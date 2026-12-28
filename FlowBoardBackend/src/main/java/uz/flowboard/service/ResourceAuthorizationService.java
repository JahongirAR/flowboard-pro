package uz.flowboard.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import uz.flowboard.exception.ApiException;
import uz.flowboard.model.Project;
import uz.flowboard.model.Task;

@Service
public class ResourceAuthorizationService {
    public void requireProjectManager(Project project, AuthService.AuthClaims claims) {
        if (!isAdmin(claims) && !project.getOwnerId().equals(claims.userId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the project owner or an admin can manage this project");
        }
    }

    public void requireTaskDeletion(Task task, Project project, AuthService.AuthClaims claims) {
        if (!isAdmin(claims)
                && !task.getReporterId().equals(claims.userId())
                && !project.getOwnerId().equals(claims.userId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the task reporter, project owner, or an admin can delete this task");
        }
    }

    private boolean isAdmin(AuthService.AuthClaims claims) {
        return "admin".equals(claims.role());
    }
}
