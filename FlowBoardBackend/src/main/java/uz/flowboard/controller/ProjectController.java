package uz.flowboard.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.flowboard.config.SecurityFilter;
import uz.flowboard.exception.ApiException;
import uz.flowboard.model.Project;
import uz.flowboard.model.Task;
import uz.flowboard.repository.ProjectRepository;
import uz.flowboard.repository.TaskRepository;
import uz.flowboard.repository.UserRepository;
import uz.flowboard.service.AuthService;
import uz.flowboard.service.ResourceAuthorizationService;
import uz.flowboard.service.TaskService;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    private final ProjectRepository projectRepo;
    private final TaskRepository taskRepo;
    private final UserRepository userRepo;
    private final TaskService taskService;
    private final ResourceAuthorizationService authorizationService;

    public ProjectController(ProjectRepository projectRepo, TaskRepository taskRepo,
                             UserRepository userRepo, TaskService taskService,
                             ResourceAuthorizationService authorizationService) {
        this.projectRepo = projectRepo;
        this.taskRepo = taskRepo;
        this.userRepo = userRepo;
        this.taskService = taskService;
        this.authorizationService = authorizationService;
    }

    public record CreateProjectReq(
            @NotBlank @Pattern(regexp = "^[A-Za-z0-9]{2,8}$") String key,
            @NotBlank @Size(min = 2, max = 80) String name,
            String description,
            String color) {}

    public record UpdateProjectReq(String name, String description, String color) {}

    private Map<String, Object> toDto(Project p) {
        List<Task> tasks = taskRepo.findByProjectId(p.getId());
        String today = LocalDate.now().toString();
        long completed = tasks.stream().filter(t -> "done".equals(t.getStatus())).count();
        long inProgress = tasks.stream().filter(t -> "in_progress".equals(t.getStatus()) || "review".equals(t.getStatus())).count();
        long overdue = tasks.stream().filter(t -> t.getDueDate() != null && t.getDueDate().compareTo(today) < 0 && !"done".equals(t.getStatus())).count();

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", p.getId());
        m.put("key", p.getKey());
        m.put("name", p.getName());
        m.put("description", p.getDescription());
        m.put("color", p.getColor());
        m.put("ownerId", p.getOwnerId());
        m.put("createdAt", p.getCreatedAt());
        m.put("updatedAt", p.getUpdatedAt());
        m.put("stats", Map.of(
                "totalTasks", tasks.size(),
                "completedTasks", completed,
                "inProgressTasks", inProgress,
                "overdueTasks", overdue,
                "memberCount", userRepo.count()
        ));
        return m;
    }

    @GetMapping
    public Map<String, Object> list() {
        List<Map<String, Object>> projects = projectRepo.findAllByOrderByCreatedAtAsc()
                .stream().map(this::toDto).toList();
        return Map.of("projects", projects);
    }

    @GetMapping("/{id}")
    public Map<String, Object> getOne(@PathVariable String id) {
        Project p = projectRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
        return Map.of("project", toDto(p), "members", userRepo.findAllByOrderByCreatedAtAsc());
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CreateProjectReq body, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        String key = body.key().toUpperCase();
        if (projectRepo.existsByKeyIgnoreCase(key)) {
            throw new ApiException(HttpStatus.CONFLICT, "Project key \"" + key + "\" is already in use");
        }
        String now = Instant.now().toString();
        Project p = new Project(
                "p-" + UUID.randomUUID().toString().substring(0, 8),
                key,
                body.name().trim(),
                body.description() == null ? "" : body.description().trim(),
                (body.color() != null && body.color().matches("^#[0-9a-fA-F]{6}$")) ? body.color() : "#7c3aed",
                claims.userId(),
                0,
                now,
                now
        );
        projectRepo.save(p);
        taskService.logActivity(p.getId(), null, claims.userId(), "created", "project", p.getName(), "Created project " + key);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("project", toDto(p)));
    }

    @PatchMapping("/{id}")
    public Map<String, Object> update(@PathVariable String id, @RequestBody UpdateProjectReq body,
                                      HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        Project p = projectRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
        authorizationService.requireProjectManager(p, claims);
        if (body.name() != null && !body.name().isBlank()) p.setName(body.name().trim());
        if (body.description() != null) p.setDescription(body.description().trim());
        if (body.color() != null && body.color().matches("^#[0-9a-fA-F]{6}$")) p.setColor(body.color());
        p.setUpdatedAt(Instant.now().toString());
        projectRepo.save(p);
        return Map.of("project", toDto(p));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable String id, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        Project project = projectRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
        authorizationService.requireProjectManager(project, claims);
        List<Task> tasks = taskRepo.findByProjectId(id);
        taskRepo.deleteAll(tasks);
        projectRepo.deleteById(id);
        return Map.of("deleted", true, "id", id);
    }
}
