package uz.flowboard.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.flowboard.config.SecurityFilter;
import uz.flowboard.exception.ApiException;
import uz.flowboard.model.Project;
import uz.flowboard.model.Sprint;
import uz.flowboard.model.Task;
import uz.flowboard.repository.ProjectRepository;
import uz.flowboard.repository.SprintRepository;
import uz.flowboard.repository.TaskRepository;
import uz.flowboard.service.AuthService;
import uz.flowboard.service.ResourceAuthorizationService;
import uz.flowboard.service.TaskService;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/sprints")
public class SprintController {
    private final SprintRepository sprintRepo;
    private final ProjectRepository projectRepo;
    private final TaskRepository taskRepo;
    private final TaskService taskService;
    private final ResourceAuthorizationService authorizationService;

    public SprintController(SprintRepository sprintRepo, ProjectRepository projectRepo,
                            TaskRepository taskRepo, TaskService taskService,
                            ResourceAuthorizationService authorizationService) {
        this.sprintRepo = sprintRepo;
        this.projectRepo = projectRepo;
        this.taskRepo = taskRepo;
        this.taskService = taskService;
        this.authorizationService = authorizationService;
    }

    public record CreateSprintReq(@NotBlank String projectId, @NotBlank String name,
                                  String goal, String startDate, String endDate) {}
    public record UpdateSprintReq(String name, String goal, String status, String startDate, String endDate) {}

    private Map<String, Object> toDto(Sprint s) {
        List<Task> st = taskRepo.findBySprintId(s.getId());
        long completed = st.stream().filter(t -> "done".equals(t.getStatus())).count();
        int totalPts = st.stream().mapToInt(Task::getStoryPoints).sum();
        int donePts = st.stream().filter(t -> "done".equals(t.getStatus())).mapToInt(Task::getStoryPoints).sum();

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", s.getId());
        m.put("projectId", s.getProjectId());
        m.put("name", s.getName());
        m.put("goal", s.getGoal());
        m.put("status", s.getStatus());
        m.put("startDate", s.getStartDate());
        m.put("endDate", s.getEndDate());
        m.put("createdAt", s.getCreatedAt());
        m.put("taskCount", st.size());
        m.put("completedCount", completed);
        m.put("storyPoints", totalPts);
        m.put("completedPoints", donePts);
        return m;
    }

    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) String projectId) {
        List<Sprint> rows = (projectId != null && !projectId.isBlank())
                ? sprintRepo.findByProjectIdOrderByCreatedAtDesc(projectId)
                : sprintRepo.findAllByOrderByCreatedAtDesc();
        return Map.of("sprints", rows.stream().map(this::toDto).toList());
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CreateSprintReq body, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        if (!projectRepo.existsById(body.projectId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Project not found");
        }
        Sprint s = new Sprint(
                "s-" + UUID.randomUUID().toString().substring(0, 8),
                body.projectId(),
                body.name().trim(),
                body.goal() == null ? "" : body.goal().trim(),
                "planned",
                body.startDate(),
                body.endDate(),
                Instant.now().toString()
        );
        sprintRepo.save(s);
        taskService.logActivity(s.getProjectId(), null, claims.userId(), "created", "sprint", s.getName(), "Planned new sprint");
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("sprint", toDto(s)));
    }

    @PatchMapping("/{id}")
    public Map<String, Object> update(@PathVariable String id, @RequestBody UpdateSprintReq body, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        Sprint s = sprintRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Sprint not found"));
        Project project = projectRepo.findById(s.getProjectId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
        authorizationService.requireProjectManager(project, claims);
        String prevStatus = s.getStatus();
        if (body.status() != null && "active".equals(body.status())) {
            List<Sprint> others = sprintRepo.findByProjectIdAndStatus(s.getProjectId(), "active");
            for (Sprint o : others) {
                if (!o.getId().equals(id)) {
                    o.setStatus("planned");
                    sprintRepo.save(o);
                }
            }
        }
        if (body.name() != null && !body.name().isBlank()) s.setName(body.name().trim());
        if (body.goal() != null) s.setGoal(body.goal().trim());
        if (body.status() != null) s.setStatus(body.status());
        if (body.startDate() != null) s.setStartDate(body.startDate());
        if (body.endDate() != null) s.setEndDate(body.endDate());
        sprintRepo.save(s);

        if (body.status() != null && !body.status().equals(prevStatus)) {
            taskService.logActivity(s.getProjectId(), null, claims.userId(), "updated", "sprint", s.getName(), "Marked sprint as " + body.status());
        }
        return Map.of("sprint", toDto(s));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable String id, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        Sprint sprint = sprintRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Sprint not found"));
        Project project = projectRepo.findById(sprint.getProjectId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
        authorizationService.requireProjectManager(project, claims);
        List<Task> tasks = taskRepo.findBySprintId(id);
        for (Task t : tasks) t.setSprintId(null);
        taskRepo.saveAll(tasks);
        sprintRepo.deleteById(id);
        return Map.of("deleted", true, "id", id);
    }
}
