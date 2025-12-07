package com.major.Agile.Dto.SprintDto;



import com.major.Agile.Entity.Enum.SprintStatus;

import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SprintRequestDTO {
	@NotBlank(message = "Title cannot be blank")
    private String title;
	
    private LocalDate startDate;
    private LocalDate endDate;
    @NotNull(message = "Status cannot be null")
    private SprintStatus status;
    @NotNull(message = "Project ID cannot be null")
    private Long projectId; 
}
