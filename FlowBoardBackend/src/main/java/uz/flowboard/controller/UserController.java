package uz.flowboard.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.flowboard.model.Task;
import uz.flowboard.model.User;
import uz.flowboard.repository.TaskRepository;
import uz.flowboard.repository.UserRepository;

import java.util.*;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserRepository userRepo;
    private final TaskRepository taskRepo;

    public UserController(UserRepository userRepo, TaskRepository taskRepo) {
        this.userRepo = userRepo;
        this.taskRepo = taskRepo;
    }

    @GetMapping
    public Map<String, Object> list() {
        List<User> users = userRepo.findAllByOrderByCreatedAtAsc();
        List<Task> tasks = taskRepo.findAll();

        Map<String, int[]> stats = new HashMap<>(); // [assigned, completed, active, points]
        for (User u : users) stats.put(u.getId(), new int[4]);
        for (Task t : tasks) {
            if (t.getAssigneeId() != null && stats.containsKey(t.getAssigneeId())) {
                int[] s = stats.get(t.getAssigneeId());
                s[0]++;
                s[3] += t.getStoryPoints();
                if ("done".equals(t.getStatus())) s[1]++;
                if ("in_progress".equals(t.getStatus()) || "review".equals(t.getStatus())) s[2]++;
            }
        }

        List<Map<String, Object>> result = users.stream().map(u -> {
            int[] s = stats.get(u.getId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("name", u.getName());
            m.put("email", u.getEmail());
            m.put("role", u.getRole());
            m.put("title", u.getTitle());
            m.put("avatarColor", u.getAvatarColor());
            m.put("createdAt", u.getCreatedAt());
            m.put("workload", Map.of(
                    "assigned", s[0],
                    "completed", s[1],
                    "active", s[2],
                    "points", s[3]
            ));
            return m;
        }).toList();

        return Map.of("users", result);
    }
}
