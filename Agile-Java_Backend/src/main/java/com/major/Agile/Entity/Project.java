package com.major.Agile.Entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Project {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String description;

    @ManyToOne
    @JoinColumn(name = "manager_id")
    private User manager;

    @OneToMany(mappedBy = "project" ,
			   cascade = CascadeType.ALL,
			   orphanRemoval = true)
    private List<Task> tasks;

    @OneToMany(mappedBy = "project",
			   cascade = CascadeType.ALL,
			   orphanRemoval = true)
    private List<Sprint> sprints;

    @ManyToMany(mappedBy = "projects")
    private List<User> developers;
}
