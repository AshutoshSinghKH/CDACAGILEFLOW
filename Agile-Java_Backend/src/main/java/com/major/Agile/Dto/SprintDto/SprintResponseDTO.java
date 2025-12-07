package com.major.Agile.Dto.SprintDto;



import com.major.Agile.Entity.Sprint;
import com.major.Agile.Entity.Enum.SprintStatus;
import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SprintResponseDTO {
    private Long id;
    private String title;
    private LocalDate startDate;
    private LocalDate endDate;
    private SprintStatus status;
    private Long projectId;
    private String projectName;
    
    public SprintResponseDTO(Sprint sprint) {
        this.id = sprint.getId();
        this.title = sprint.getTitle();
        this.startDate = sprint.getStartDate();
        this.endDate = sprint.getEndDate();
        this.status = sprint.getStatus();
        this.projectId = sprint.getProject().getId();
        this.projectName = sprint.getProject().getTitle();
    }
}
