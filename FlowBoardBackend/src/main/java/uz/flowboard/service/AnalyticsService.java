package uz.flowboard.service;

import org.springframework.stereotype.Service;
import uz.flowboard.model.Project;
import uz.flowboard.model.Sprint;
import uz.flowboard.model.Task;
import uz.flowboard.model.User;
import uz.flowboard.repository.ProjectRepository;
import uz.flowboard.repository.SprintRepository;
import uz.flowboard.repository.TaskRepository;
import uz.flowboard.repository.UserRepository;

import java.time.LocalDate;
import java.util.*;

@Service
public class AnalyticsService {
    private final TaskRepository taskRepo;
    private final ProjectRepository projectRepo;
    private final SprintRepository sprintRepo;
    private final UserRepository userRepo;

    public AnalyticsService(TaskRepository taskRepo, ProjectRepository projectRepo,
                            SprintRepository sprintRepo, UserRepository userRepo) {
        this.taskRepo = taskRepo;
        this.projectRepo = projectRepo;
        this.sprintRepo = sprintRepo;
        this.userRepo = userRepo;
    }

    public Map<String, Object> getOverview(String projectId) {
        List<Task> tasks = (projectId != null && !projectId.isBlank())
                ? taskRepo.findByProjectId(projectId)
                : taskRepo.findAll();
        List<Project> projects = projectRepo.findAllByOrderByCreatedAtAsc();
        List<Sprint> sprints = (projectId != null && !projectId.isBlank())
                ? sprintRepo.findByProjectIdOrderByStartDateAsc(projectId)
                : sprintRepo.findAllByOrderByStartDateAsc();
        List<User> users = userRepo.findAllByOrderByCreatedAtAsc();
        String today = LocalDate.now().toString();

        Map<String, Integer> statusCounts = new LinkedHashMap<>();
        for (String s : List.of("backlog", "todo", "in_progress", "review", "done")) {
            statusCounts.put(s, 0);
        }
        Map<String, Integer> priorityCounts = new LinkedHashMap<>();
        for (String p : List.of("low", "medium", "high", "urgent")) {
            priorityCounts.put(p, 0);
        }

        int totalPoints = 0;
        int completedPoints = 0;
        int overdueCount = 0;

        Map<String, int[]> workloadMap = new HashMap<>(); // [assigned, completed, inProgress, points]
        for (User u : users) workloadMap.put(u.getId(), new int[4]);

        for (Task t : tasks) {
            statusCounts.merge(t.getStatus(), 1, Integer::sum);
            priorityCounts.merge(t.getPriority(), 1, Integer::sum);
            totalPoints += t.getStoryPoints();
            if ("done".equals(t.getStatus())) completedPoints += t.getStoryPoints();
            if (t.getDueDate() != null && t.getDueDate().compareTo(today) < 0 && !"done".equals(t.getStatus())) {
                overdueCount++;
            }
            if (t.getAssigneeId() != null && workloadMap.containsKey(t.getAssigneeId())) {
                int[] stats = workloadMap.get(t.getAssigneeId());
                stats[0]++;
                stats[3] += t.getStoryPoints();
                if ("done".equals(t.getStatus())) stats[1]++;
                if ("in_progress".equals(t.getStatus()) || "review".equals(t.getStatus())) stats[2]++;
            }
        }

        int totalTasks = tasks.size();
        int completedTasks = statusCounts.getOrDefault("done", 0);
        int inProgressTasks = statusCounts.getOrDefault("in_progress", 0) + statusCounts.getOrDefault("review", 0);
        int completionRate = totalTasks > 0 ? Math.round((completedTasks * 100f) / totalTasks) : 0;
        long activeSprintCount = sprints.stream().filter(s -> "active".equals(s.getStatus())).count();

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("totalTasks", totalTasks);
        kpis.put("completedTasks", completedTasks);
        kpis.put("inProgressTasks", inProgressTasks);
        kpis.put("overdueTasks", overdueCount);
        kpis.put("totalPoints", totalPoints);
        kpis.put("completedPoints", completedPoints);
        kpis.put("completionRate", completionRate);
        kpis.put("projectCount", projects.size());
        kpis.put("activeSprintCount", activeSprintCount);

        List<Map<String, Object>> statusDistribution = List.of(
                Map.of("key", "backlog", "name", "Backlog", "value", statusCounts.get("backlog"), "color", "#64748b"),
                Map.of("key", "todo", "name", "To Do", "value", statusCounts.get("todo"), "color", "#0ea5e9"),
                Map.of("key", "in_progress", "name", "In Progress", "value", statusCounts.get("in_progress"), "color", "#8b5cf6"),
                Map.of("key", "review", "name", "In Review", "value", statusCounts.get("review"), "color", "#f59e0b"),
                Map.of("key", "done", "name", "Done", "value", statusCounts.get("done"), "color", "#10b981")
        );

        List<Map<String, Object>> priorityBreakdown = List.of(
                Map.of("key", "low", "name", "Low", "count", priorityCounts.get("low"), "color", "#64748b"),
                Map.of("key", "medium", "name", "Medium", "count", priorityCounts.get("medium"), "color", "#0ea5e9"),
                Map.of("key", "high", "name", "High", "count", priorityCounts.get("high"), "color", "#f97316"),
                Map.of("key", "urgent", "name", "Urgent", "count", priorityCounts.get("urgent"), "color", "#f43f5e")
        );

        List<Map<String, Object>> sprintVelocity = sprints.stream().map(s -> {
            List<Task> st = tasks.stream().filter(t -> s.getId().equals(t.getSprintId())).toList();
            int planned = st.stream().mapToInt(Task::getStoryPoints).sum();
            int completed = st.stream().filter(t -> "done".equals(t.getStatus())).mapToInt(Task::getStoryPoints).sum();
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("name", s.getName().split("—")[0].trim());
            m.put("fullName", s.getName());
            m.put("status", s.getStatus());
            m.put("planned", planned);
            m.put("completed", completed);
            m.put("taskCount", st.size());
            return m;
        }).toList();

        List<Map<String, Object>> byProject = projects.stream().map(p -> {
            List<Task> pt = tasks.stream().filter(t -> p.getId().equals(t.getProjectId())).toList();
            long pDone = pt.stream().filter(t -> "done".equals(t.getStatus())).count();
            int rate = pt.isEmpty() ? 0 : Math.round((pDone * 100f) / pt.size());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", p.getId());
            m.put("key", p.getKey());
            m.put("name", p.getName());
            m.put("color", p.getColor());
            m.put("total", pt.size());
            m.put("completed", pDone);
            m.put("rate", rate);
            return m;
        }).toList();

        List<Map<String, Object>> workload = users.stream().map(u -> {
            int[] w = workloadMap.get(u.getId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("user", u);
            m.put("assigned", w[0]);
            m.put("completed", w[1]);
            m.put("inProgress", w[2]);
            m.put("points", w[3]);
            return m;
        }).toList();

        List<Map<String, Object>> upcomingDeadlines = tasks.stream()
                .filter(t -> t.getDueDate() != null && !t.getDueDate().isBlank() && !"done".equals(t.getStatus()))
                .sorted(Comparator.comparing(Task::getDueDate))
                .limit(6)
                .map(t -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", t.getId());
                    m.put("projectId", t.getProjectId());
                    m.put("key", t.getKey());
                    m.put("title", t.getTitle());
                    m.put("priority", t.getPriority());
                    m.put("status", t.getStatus());
                    m.put("dueDate", t.getDueDate());
                    m.put("isOverdue", t.getDueDate().compareTo(today) < 0);
                    return m;
                }).toList();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("kpis", kpis);
        res.put("statusDistribution", statusDistribution);
        res.put("priorityBreakdown", priorityBreakdown);
        res.put("sprintVelocity", sprintVelocity);
        res.put("workload", workload);
        res.put("byProject", byProject);
        res.put("upcomingDeadlines", upcomingDeadlines);
        return res;
    }
}
