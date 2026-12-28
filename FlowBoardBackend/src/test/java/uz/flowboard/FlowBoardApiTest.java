package uz.flowboard;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.env.Environment;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:flowboardtest;DB_CLOSE_DELAY=-1;MODE=PostgreSQL",
        "flowboard.jwt.secret=flowboard-api-test-only-signing-secret-32bytes",
        "flowboard.demo-data.enabled=true"
})
class FlowBoardApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private Environment environment;

    private final ObjectMapper mapper = new ObjectMapper();

    private String loginAsDemo() throws Exception {
        return loginAs("demo@flowboard.dev");
    }

    private String loginAs(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"Demo1234!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isString())
                .andReturn();
        JsonNode root = mapper.readTree(result.getResponse().getContentAsString());
        return root.get("token").asText();
    }

    @Test
    void healthEndpointReturnsJavaSpringStatus() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"))
                .andExpect(jsonPath("$.framework").value(containsString("Spring Boot")))
                .andExpect(jsonPath("$.javaVersion").isString());
    }

    @Test
    void h2ConsoleIsDisabledByDefault() {
        assertFalse(environment.getProperty("spring.h2.console.enabled", Boolean.class));
    }

    @Test
    void protectedEndpointRejectsUnauthenticated() throws Exception {
        mockMvc.perform(get("/api/projects"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginRejectsInvalidCredentialsWithoutRevealingWhetherAccountExists() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"demo@flowboard.dev\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid email or password"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"missing@flowboard.dev\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid email or password"));
    }

    @Test
    void registrationRejectsInvalidPasswordAndDuplicateEmail() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"New User\",\"email\":\"new@flowboard.dev\",\"password\":\"short\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error", startsWith("password:")));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Demo User\",\"email\":\"demo@flowboard.dev\",\"password\":\"Another123!\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("An account with this email already exists"));
    }

    @Test
    void taskCreationRejectsInvalidTitleAndUnknownProject() throws Exception {
        String token = loginAsDemo();

        mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":\"p-flow\",\"title\":\"x\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("title must be at least 2 characters"));

        mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":\"missing-project\",\"title\":\"Valid title\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Project not found"));
    }

    @Test
    void membersCannotDeleteOrManageResourcesOwnedByAnotherProjectOwner() throws Exception {
        String token = loginAs("malika@flowboard.dev");

        mockMvc.perform(delete("/api/projects/p-flow")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/tasks/t-flow-1")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/sprints/s-flow-1")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"active\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/sprints/s-flow-1")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        String taskId = mapper.readTree(mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":\"p-flow\",\"title\":\"Member-reported task\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("task").get("id").asText();

        mockMvc.perform(delete("/api/tasks/" + taskId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void projectOwnersCanManageTheirProjectsSprintsAndReportedTasks() throws Exception {
        String token = loginAs("malika@flowboard.dev");
        String projectId = mapper.readTree(mockMvc.perform(post("/api/projects")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"key\":\"MAL\",\"name\":\"Malika Project\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("project").get("id").asText();

        String sprintId = mapper.readTree(mockMvc.perform(post("/api/sprints")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":\"" + projectId + "\",\"name\":\"Malika Sprint\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("sprint").get("id").asText();

        mockMvc.perform(patch("/api/sprints/" + sprintId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"active\"}"))
                .andExpect(status().isOk());

        String taskId = mapper.readTree(mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":\"" + projectId + "\",\"title\":\"Malika task\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("task").get("id").asText();

        mockMvc.perform(delete("/api/tasks/" + taskId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/sprints/" + sprintId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/projects/" + projectId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void fullWorkflowProjectsTasksMoveCommentsAnalytics() throws Exception {
        String token = loginAsDemo();

        mockMvc.perform(get("/api/projects")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.projects", hasSize(greaterThanOrEqualTo(3))));

        MvcResult created = mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":\"p-flow\",\"title\":\"Verify Java Spring API\",\"priority\":\"high\",\"storyPoints\":5}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.task.status").value("todo"))
                .andReturn();

        String taskId = mapper.readTree(created.getResponse().getContentAsString()).get("task").get("id").asText();

        mockMvc.perform(patch("/api/tasks/" + taskId + "/move")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"in_progress\",\"position\":0}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.task.status").value("in_progress"));

        mockMvc.perform(post("/api/comments")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"taskId\":\"" + taskId + "\",\"content\":\"Tested with MockMvc!\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.comment.content").value("Tested with MockMvc!"));

        mockMvc.perform(get("/api/analytics/overview")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kpis.totalTasks", greaterThanOrEqualTo(20)));

        mockMvc.perform(delete("/api/tasks/" + taskId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }
}
