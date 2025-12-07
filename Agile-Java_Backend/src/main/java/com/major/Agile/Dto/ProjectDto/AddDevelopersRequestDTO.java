package com.major.Agile.Dto.ProjectDto;

import java.util.List;
import jakarta.validation.constraints.NotEmpty;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor

public class AddDevelopersRequestDTO {

    @NotEmpty(message = "Developer IDs list cannot be empty")
    private List<Long> developerIds;

    
}
