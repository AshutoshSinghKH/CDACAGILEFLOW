
package com.major.Agile.Entity;



import com.major.Agile.Entity.Enum.*;
//import com.major.Agile.Entity.*;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    private String password;

    @Enumerated(EnumType.STRING)
    private Gender gender;


    @Enumerated(EnumType.STRING)
    private RoleType role;

    @OneToMany(mappedBy = "manager" ,
			   cascade = CascadeType.ALL,
			   orphanRemoval = true)
    private List<Project> managedProjects;

    @OneToMany(mappedBy = "assignedTo",
			   cascade = CascadeType.ALL,
			   orphanRemoval = true)
    private List<Task> assignedTasks;

    @OneToMany(mappedBy = "developer",
			   cascade = CascadeType.ALL,
			   orphanRemoval = true)
    private List<DailyReport> dailyReports;

    @OneToMany(mappedBy = "user",
			   cascade = CascadeType.ALL,
			   orphanRemoval = true)
    private List<ActivityLog> activityLogs;

    @OneToMany(mappedBy = "uploadedBy",
			   cascade = CascadeType.ALL,
			   orphanRemoval = true)
    private List<Attachment> attachments;

    @OneToMany(mappedBy = "reportedBy",
			   cascade = CascadeType.ALL,
			   orphanRemoval = true)
    private List<Bug> reportedBugs ;

    @ManyToMany
    @JoinTable(
      name = "DeveloperProjects",
      joinColumns = @JoinColumn(name = "developer_id"),
      inverseJoinColumns = @JoinColumn(name = "project_id")
    )
    private List<Project> projects;

	
}
