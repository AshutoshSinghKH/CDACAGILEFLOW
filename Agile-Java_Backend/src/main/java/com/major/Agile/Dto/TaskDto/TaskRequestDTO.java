package com.major.Agile.Dto.TaskDto;

import com.major.Agile.Entity.Enum.TaskStatus;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskRequestDTO {
	@NotBlank
    private String title;
    private String description;
    @NotNull(message = "Status cannot be null")
    private TaskStatus status;
    @NotNull(message = "Assigned To ID cannot be null")
    private Long assignedToId;
    @NotNull(message = "Project ID cannot be null")
    private Long projectId;
}
