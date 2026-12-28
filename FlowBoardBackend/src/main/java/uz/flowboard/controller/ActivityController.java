package uz.flowboard.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import uz.flowboard.model.ActivityLog;
import uz.flowboard.model.User;
import uz.flowboard.repository.ActivityLogRepository;
import uz.flowboard.repository.UserRepository;

import java.util.*;

@RestController
@RequestMapping("/api/activity")
public class ActivityController {
    private final ActivityLogRepository activityRepo;
    private final UserRepository userRepo;

    public ActivityController(ActivityLogRepository activityRepo, UserRepository userRepo) {
        this.activityRepo = activityRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) String projectId,
                                    @RequestParam(defaultValue = "20") int limit) {
        int clamped = Math.max(1, Math.min(limit, 100));
        Map<String, User> userMap = new HashMap<>();
        for (User u : userRepo.findAll()) userMap.put(u.getId(), u);

        List<ActivityLog> logs = (projectId != null && !projectId.isBlank())
                ? activityRepo.findByProjectIdOrderByCreatedAtDesc(projectId)
                : activityRepo.findAllByOrderByCreatedAtDesc();

        List<Map<String, Object>> result = logs.stream().limit(clamped).map(a -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", a.getId());
            m.put("projectId", a.getProjectId());
            m.put("taskId", a.getTaskId());
            m.put("userId", a.getUserId());
            m.put("action", a.getAction());
            m.put("entityType", a.getEntityType());
            m.put("entityTitle", a.getEntityTitle());
            m.put("details", a.getDetails());
            m.put("createdAt", a.getCreatedAt());
            m.put("user", userMap.get(a.getUserId()));
            return m;
        }).toList();

        return Map.of("activities", result);
    }
}
