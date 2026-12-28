package uz.flowboard.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import uz.flowboard.model.ActivityLog;
import uz.flowboard.model.Project;
import uz.flowboard.model.Task;
import uz.flowboard.model.User;
import uz.flowboard.repository.ActivityLogRepository;
import uz.flowboard.repository.CommentRepository;
import uz.flowboard.repository.ProjectRepository;
import uz.flowboard.repository.TaskRepository;
import uz.flowboard.repository.UserRepository;

import java.time.Instant;
import java.util.*;

@Service
public class TaskService {
    private final TaskRepository taskRepo;
    private final ProjectRepository projectRepo;
    private final UserRepository userRepo;
    private final CommentRepository commentRepo;
    private final ActivityLogRepository activityRepo;
    private final ObjectMapper mapper = new ObjectMapper();

    public TaskService(TaskRepository taskRepo, ProjectRepository projectRepo, UserRepository userRepo,
                       CommentRepository commentRepo, ActivityLogRepository activityRepo) {
        this.taskRepo = taskRepo;
        this.projectRepo = projectRepo;
        this.userRepo = userRepo;
        this.commentRepo = commentRepo;
        this.activityRepo = activityRepo;
    }

    public List<Map<String, Object>> hydrateTasks(List<Task> tasks) {
        if (tasks.isEmpty()) return List.of();
        Map<String, User> userMap = new HashMap<>();
        for (User u : userRepo.findAll()) userMap.put(u.getId(), u);

        Map<String, String> projectKeyMap = new HashMap<>();
        for (Project p : projectRepo.findAll()) projectKeyMap.put(p.getId(), p.getKey());

        List<Map<String, Object>> result = new ArrayList<>(tasks.size());
        for (Task t : tasks) {
            result.add(toDto(t, projectKeyMap, userMap));
        }
        return result;
    }

    public Map<String, Object> hydrateTask(Task task) {
        return hydrateTasks(List.of(task)).get(0);
    }

    private Map<String, Object> toDto(Task t, Map<String, String> projectKeyMap, Map<String, User> userMap) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", t.getId());
        m.put("projectId", t.getProjectId());
        m.put("projectKey", projectKeyMap.getOrDefault(t.getProjectId(), ""));
        m.put("sprintId", t.getSprintId());
        m.put("key", t.getKey());
        m.put("title", t.getTitle());
        m.put("description", t.getDescription());
        m.put("status", t.getStatus());
        m.put("priority", t.getPriority());
        m.put("position", t.getPosition());
        m.put("assigneeId", t.getAssigneeId());
        m.put("reporterId", t.getReporterId());
        m.put("storyPoints", t.getStoryPoints());
        m.put("dueDate", t.getDueDate());
        m.put("labels", parseJson(t.getLabelsJson(), new TypeReference<List<String>>() {}, List.of()));
        m.put("subtasks", parseJson(t.getSubtasksJson(), new TypeReference<List<Map<String, Object>>>() {}, List.of()));
        m.put("commentCount", commentRepo.countByTaskId(t.getId()));
        m.put("createdAt", t.getCreatedAt());
        m.put("updatedAt", t.getUpdatedAt());
        m.put("assignee", t.getAssigneeId() != null ? userMap.get(t.getAssigneeId()) : null);
        m.put("reporter", userMap.get(t.getReporterId()));
        return m;
    }

    public void reorderColumn(String projectId, String status, String movedTaskId, int targetPosition) {
        List<Task> colTasks = new ArrayList<>(
                taskRepo.findByProjectIdAndStatusOrderByPositionAscUpdatedAtDesc(projectId, status)
        );
        Task moved = null;
        Iterator<Task> it = colTasks.iterator();
        while (it.hasNext()) {
            Task t = it.next();
            if (t.getId().equals(movedTaskId)) {
                moved = t;
                it.remove();
            }
        }
        if (moved != null) {
            int clamped = Math.max(0, Math.min(targetPosition, colTasks.size()));
            colTasks.add(clamped, moved);
        }
        for (int i = 0; i < colTasks.size(); i++) {
            colTasks.get(i).setPosition(i);
        }
        taskRepo.saveAll(colTasks);
    }

    public void logActivity(String projectId, String taskId, String userId,
                            String action, String entityType, String entityTitle, String details) {
        activityRepo.save(new ActivityLog(
                UUID.randomUUID().toString(),
                projectId,
                taskId,
                userId,
                action,
                entityType,
                entityTitle,
                details == null ? "" : details,
                Instant.now().toString()
        ));
    }

    public String toJson(Object value) {
        try {
            return mapper.writeValueAsString(value);
        } catch (Exception e) {
            return "[]";
        }
    }

    private <T> T parseJson(String raw, TypeReference<T> ref, T fallback) {
        try {
            return mapper.readValue(raw == null ? "[]" : raw, ref);
        } catch (Exception e) {
            return fallback;
        }
    }
}
