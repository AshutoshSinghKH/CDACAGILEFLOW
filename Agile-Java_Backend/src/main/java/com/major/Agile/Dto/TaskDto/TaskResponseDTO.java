package com.major.Agile.Dto.TaskDto;



import com.major.Agile.Dto.userDto.UserResponseDto;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskResponseDTO {
    private Long id;
    private String title;
    private String description;
    private String status;
    private UserResponseDto assignedTo;
    private Long projectId;

    public TaskResponseDTO(com.major.Agile.Entity.Task task) {
        this.id = task.getId();
        this.title = task.getTitle();
        this.description = task.getDescription();
        this.status = task.getStatus().name();
        this.assignedTo = new UserResponseDto(task.getAssignedTo());
        this.projectId = task.getProject() != null ? task.getProject().getId() : null;
    }
}

