package uz.flowboard.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import uz.flowboard.repository.ProjectRepository;
import uz.flowboard.repository.SprintRepository;
import uz.flowboard.repository.TaskRepository;
import uz.flowboard.repository.UserRepository;
import uz.flowboard.service.AnalyticsService;
import uz.flowboard.service.TaskService;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {
    private final AnalyticsService analyticsService;
    private final UserRepository userRepo;
    private final ProjectRepository projectRepo;
    private final SprintRepository sprintRepo;
    private final TaskRepository taskRepo;
    private final TaskService taskService;

    public AnalyticsController(AnalyticsService analyticsService, UserRepository userRepo,
                               ProjectRepository projectRepo, SprintRepository sprintRepo,
                               TaskRepository taskRepo, TaskService taskService) {
        this.analyticsService = analyticsService;
        this.userRepo = userRepo;
        this.projectRepo = projectRepo;
        this.sprintRepo = sprintRepo;
        this.taskRepo = taskRepo;
        this.taskService = taskService;
    }

    @GetMapping("/overview")
    public Map<String, Object> overview(@RequestParam(required = false) String projectId) {
        return analyticsService.getOverview(projectId);
    }

    @GetMapping("/export")
    public ResponseEntity<String> export() throws Exception {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("exportedAt", Instant.now().toString());
        payload.put("workspace", "FlowBoard Pro (Java Spring Boot)");
        payload.put("users", userRepo.findAllByOrderByCreatedAtAsc());
        payload.put("projects", projectRepo.findAllByOrderByCreatedAtAsc());
        payload.put("sprints", sprintRepo.findAllByOrderByCreatedAtDesc());
        payload.put("tasks", taskService.hydrateTasks(taskRepo.findAll()));

        ObjectMapper mapper = new ObjectMapper().enable(SerializationFeature.INDENT_OUTPUT);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_JSON)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"flowboard-export.json\"")
                .body(mapper.writeValueAsString(payload));
    }
}
