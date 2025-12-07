package com.major.Agile.Dto.ProjectDto;



import com.major.Agile.Dto.userDto.*;
import com.major.Agile.Entity.Project;

import lombok.*;

import java.util.List;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectResponseDTO {
    private Long id;
    private String title;
    private String description;

    private UserResponseDto manager;
    private List<UserResponseDto> developers;
    
    public ProjectResponseDTO(Project project) {
        this.id = project.getId();
        this.title = project.getTitle();
        this.description = project.getDescription();
        this.manager = new UserResponseDto(project.getManager());
        this.developers = project.getDevelopers()
                                 .stream()
                                 .map(UserResponseDto::new)
                                 .collect(Collectors.toList());
    }
}

