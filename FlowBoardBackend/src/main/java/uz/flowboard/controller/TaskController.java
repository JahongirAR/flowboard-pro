package uz.flowboard.controller;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.flowboard.config.SecurityFilter;
import uz.flowboard.exception.ApiException;
import uz.flowboard.model.Project;
import uz.flowboard.model.Task;
import uz.flowboard.repository.CommentRepository;
import uz.flowboard.repository.ProjectRepository;
import uz.flowboard.repository.TaskRepository;
import uz.flowboard.service.AuthService;
import uz.flowboard.service.ResourceAuthorizationService;
import uz.flowboard.service.TaskService;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {
    private static final Map<String, String> STATUS_LABELS = Map.of(
            "backlog", "Backlog",
            "todo", "To Do",
            "in_progress", "In Progress",
            "review", "In Review",
            "done", "Done"
    );

    private final TaskRepository taskRepo;
    private final ProjectRepository projectRepo;
    private final CommentRepository commentRepo;
    private final TaskService taskService;
    private final ResourceAuthorizationService authorizationService;

    public TaskController(TaskRepository taskRepo, ProjectRepository projectRepo,
                          CommentRepository commentRepo, TaskService taskService,
                          ResourceAuthorizationService authorizationService) {
        this.taskRepo = taskRepo;
        this.projectRepo = projectRepo;
        this.commentRepo = commentRepo;
        this.taskService = taskService;
        this.authorizationService = authorizationService;
    }

    @GetMapping
    public Map<String, Object> list(
            @RequestParam(required = false) String projectId,
            @RequestParam(required = false) String sprintId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String assigneeId,
            @RequestParam(required = false) String q) {

        String needle = (q == null) ? "" : q.trim().toLowerCase();
        List<Task> filtered = taskRepo.findAllByOrderByPositionAscUpdatedAtDesc().stream()
                .filter(t -> projectId == null || projectId.isBlank() || projectId.equals(t.getProjectId()))
                .filter(t -> {
                    if (sprintId == null || sprintId.isBlank()) return true;
                    return "none".equals(sprintId) ? t.getSprintId() == null : sprintId.equals(t.getSprintId());
                })
                .filter(t -> status == null || status.isBlank() || status.equals(t.getStatus()))
                .filter(t -> priority == null || priority.isBlank() || priority.equals(t.getPriority()))
                .filter(t -> {
                    if (assigneeId == null || assigneeId.isBlank()) return true;
                    return "unassigned".equals(assigneeId) ? t.getAssigneeId() == null : assigneeId.equals(t.getAssigneeId());
                })
                .filter(t -> needle.isEmpty()
                        || t.getTitle().toLowerCase().contains(needle)
                        || t.getKey().toLowerCase().contains(needle)
                        || t.getDescription().toLowerCase().contains(needle))
                .toList();

        return Map.of("tasks", taskService.hydrateTasks(filtered));
    }

    @GetMapping("/{id}")
    public Map<String, Object> getOne(@PathVariable String id) {
        Task t = taskRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found"));
        return Map.of("task", taskService.hydrateTask(t));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Map<String, Object> body, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        String projectId = asString(body.get("projectId"));
        String title = asString(body.get("title"));
        if (projectId == null || projectId.isBlank()) throw new ApiException(HttpStatus.BAD_REQUEST, "projectId is required");
        if (title == null || title.trim().length() < 2) throw new ApiException(HttpStatus.BAD_REQUEST, "title must be at least 2 characters");

        Project p = projectRepo.findById(projectId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));

        int seq = p.getTaskSeq() + 1;
        String now = Instant.now().toString();
        p.setTaskSeq(seq);
        p.setUpdatedAt(now);
        projectRepo.save(p);

        String status = Optional.ofNullable(asString(body.get("status"))).orElse("todo");
        int maxPos = taskRepo.findByProjectIdAndStatusOrderByPositionAscUpdatedAtDesc(projectId, status).size();

        Task t = new Task();
        t.setId("t-" + UUID.randomUUID().toString().substring(0, 8));
        t.setProjectId(projectId);
        t.setSprintId(blankToNull(asString(body.get("sprintId"))));
        t.setKey(p.getKey() + "-" + seq);
        t.setTitle(title.trim());
        t.setDescription(Optional.ofNullable(asString(body.get("description"))).orElse(""));
        t.setStatus(status);
        t.setPriority(Optional.ofNullable(asString(body.get("priority"))).orElse("medium"));
        t.setPosition(maxPos);
        t.setAssigneeId(blankToNull(asString(body.get("assigneeId"))));
        t.setReporterId(claims.userId());
        t.setStoryPoints(asInt(body.get("storyPoints"), 2));
        t.setDueDate(blankToNull(asString(body.get("dueDate"))));
        t.setLabelsJson(body.containsKey("labels") ? taskService.toJson(body.get("labels")) : "[]");
        t.setSubtasksJson(body.containsKey("subtasks") ? taskService.toJson(body.get("subtasks")) : "[]");
        t.setCreatedAt(now);
        t.setUpdatedAt(now);
        taskRepo.save(t);

        taskService.logActivity(projectId, t.getId(), claims.userId(), "created", "task", t.getKey(),
                "Created \"" + t.getTitle() + "\" in " + STATUS_LABELS.getOrDefault(status, status));

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("task", taskService.hydrateTask(t)));
    }

    @PatchMapping("/{id}")
    public Map<String, Object> update(@PathVariable String id, @RequestBody Map<String, Object> body, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        Task t = taskRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found"));

        String prevStatus = t.getStatus();
        if (body.containsKey("sprintId")) t.setSprintId(blankToNull(asString(body.get("sprintId"))));
        if (body.containsKey("title") && asString(body.get("title")) != null) t.setTitle(asString(body.get("title")).trim());
        if (body.containsKey("description")) t.setDescription(Optional.ofNullable(asString(body.get("description"))).orElse(""));
        if (body.containsKey("status") && asString(body.get("status")) != null) t.setStatus(asString(body.get("status")));
        if (body.containsKey("priority") && asString(body.get("priority")) != null) t.setPriority(asString(body.get("priority")));
        if (body.containsKey("assigneeId")) t.setAssigneeId(blankToNull(asString(body.get("assigneeId"))));
        if (body.containsKey("storyPoints")) t.setStoryPoints(asInt(body.get("storyPoints"), t.getStoryPoints()));
        if (body.containsKey("dueDate")) t.setDueDate(blankToNull(asString(body.get("dueDate"))));
        if (body.containsKey("labels")) t.setLabelsJson(taskService.toJson(body.get("labels")));
        if (body.containsKey("subtasks")) t.setSubtasksJson(taskService.toJson(body.get("subtasks")));
        t.setUpdatedAt(Instant.now().toString());
        taskRepo.save(t);

        if (!prevStatus.equals(t.getStatus())) {
            taskService.reorderColumn(t.getProjectId(), t.getStatus(), t.getId(), 0);
            taskService.logActivity(t.getProjectId(), t.getId(), claims.userId(), "moved", "task", t.getKey(),
                    "Moved from " + STATUS_LABELS.getOrDefault(prevStatus, prevStatus) + " to " + STATUS_LABELS.getOrDefault(t.getStatus(), t.getStatus()));
        } else {
            taskService.logActivity(t.getProjectId(), t.getId(), claims.userId(), "updated", "task", t.getKey(), "Updated task details");
        }
        return Map.of("task", taskService.hydrateTask(taskRepo.findById(id).orElseThrow()));
    }

    @PatchMapping("/{id}/move")
    public Map<String, Object> move(@PathVariable String id, @RequestBody Map<String, Object> body, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        Task t = taskRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found"));

        String prevStatus = t.getStatus();
        String newStatus = Optional.ofNullable(asString(body.get("status"))).orElse(prevStatus);
        int position = asInt(body.get("position"), 0);

        t.setStatus(newStatus);
        t.setUpdatedAt(Instant.now().toString());
        taskRepo.save(t);
        taskService.reorderColumn(t.getProjectId(), newStatus, t.getId(), position);

        if (!prevStatus.equals(newStatus)) {
            taskService.logActivity(t.getProjectId(), t.getId(), claims.userId(), "moved", "task", t.getKey(),
                    "Moved to " + STATUS_LABELS.getOrDefault(newStatus, newStatus));
        }
        return Map.of("task", taskService.hydrateTask(taskRepo.findById(id).orElseThrow()));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable String id, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        Task t = taskRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found"));
        Project project = projectRepo.findById(t.getProjectId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
        authorizationService.requireTaskDeletion(t, project, claims);
        commentRepo.deleteAll(commentRepo.findByTaskIdOrderByCreatedAtAsc(id));
        taskRepo.deleteById(id);
        taskService.logActivity(t.getProjectId(), null, claims.userId(), "deleted", "task", t.getKey(), "Deleted \"" + t.getTitle() + "\"");
        return Map.of("deleted", true, "id", id);
    }

    private String asString(Object o) {
        return o == null ? null : String.valueOf(o);
    }

    private String blankToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    private int asInt(Object o, int fallback) {
        if (o instanceof Number n) return n.intValue();
        if (o instanceof String s) {
            try { return Integer.parseInt(s); } catch (NumberFormatException ignored) {}
        }
        return fallback;
    }
}
