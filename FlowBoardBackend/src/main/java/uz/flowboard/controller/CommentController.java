package uz.flowboard.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import uz.flowboard.config.SecurityFilter;
import uz.flowboard.exception.ApiException;
import uz.flowboard.model.Comment;
import uz.flowboard.model.Task;
import uz.flowboard.model.User;
import uz.flowboard.repository.CommentRepository;
import uz.flowboard.repository.TaskRepository;
import uz.flowboard.repository.UserRepository;
import uz.flowboard.service.AuthService;
import uz.flowboard.service.TaskService;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/comments")
public class CommentController {
    private final CommentRepository commentRepo;
    private final TaskRepository taskRepo;
    private final UserRepository userRepo;
    private final TaskService taskService;

    public CommentController(CommentRepository commentRepo, TaskRepository taskRepo,
                             UserRepository userRepo, TaskService taskService) {
        this.commentRepo = commentRepo;
        this.taskRepo = taskRepo;
        this.userRepo = userRepo;
        this.taskService = taskService;
    }

    public record CreateCommentReq(@NotBlank String taskId, @NotBlank String content) {}

    @GetMapping("/task/{taskId}")
    public Map<String, Object> listByTask(@PathVariable String taskId) {
        Map<String, User> userMap = new HashMap<>();
        for (User u : userRepo.findAll()) userMap.put(u.getId(), u);

        List<Map<String, Object>> comments = commentRepo.findByTaskIdOrderByCreatedAtAsc(taskId).stream().map(c -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", c.getId());
            m.put("taskId", c.getTaskId());
            m.put("userId", c.getUserId());
            m.put("content", c.getContent());
            m.put("createdAt", c.getCreatedAt());
            m.put("updatedAt", c.getUpdatedAt());
            m.put("user", userMap.get(c.getUserId()));
            return m;
        }).toList();
        return Map.of("comments", comments);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CreateCommentReq body, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        Task t = taskRepo.findById(body.taskId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Task not found"));

        String now = Instant.now().toString();
        Comment c = new Comment("c-" + UUID.randomUUID().toString().substring(0, 8),
                body.taskId(), claims.userId(), body.content().trim(), now, now);
        commentRepo.save(c);

        String preview = c.getContent().length() > 80 ? c.getContent().substring(0, 80) : c.getContent();
        taskService.logActivity(t.getProjectId(), t.getId(), claims.userId(), "commented", "task", t.getKey(), preview);

        User author = userRepo.findById(claims.userId()).orElse(null);
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", c.getId());
        dto.put("taskId", c.getTaskId());
        dto.put("userId", c.getUserId());
        dto.put("content", c.getContent());
        dto.put("createdAt", c.getCreatedAt());
        dto.put("updatedAt", c.getUpdatedAt());
        dto.put("user", author);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("comment", dto));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable String id, HttpServletRequest req) {
        AuthService.AuthClaims claims = (AuthService.AuthClaims) req.getAttribute(SecurityFilter.ATTR_USER);
        Comment c = commentRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Comment not found"));
        if (!c.getUserId().equals(claims.userId()) && !"admin".equals(claims.role())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only delete your own comments");
        }
        commentRepo.deleteById(id);
        return Map.of("deleted", true, "id", id);
    }
}
