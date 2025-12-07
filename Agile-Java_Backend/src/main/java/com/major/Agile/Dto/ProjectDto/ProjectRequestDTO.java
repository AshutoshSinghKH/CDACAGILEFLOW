package com.major.Agile.Dto.ProjectDto;



import java.util.List;

import jakarta.validation.constraints.*;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectRequestDTO {
	@NotBlank(message = "Title cannot be blank")
    private String title;
	
    private String description;
    @NotNull(message = "Manager ID cannot be null")
    private Long managerId;
    
    private List<Long> developerIds;
}
