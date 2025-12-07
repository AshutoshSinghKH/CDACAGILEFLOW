# 🚀 Agile Project Management Backend Architecture Guide

## 📋 Table of Contents
1. [The Big Picture: MVC Architecture](#the-big-picture-mvc-architecture)
2. [Spring Boot Core Concepts](#spring-boot-core-concepts)
3. [The Complete Story: Frontend to Database](#the-complete-story-frontend-to-database)
4. [Detailed Code Analysis](#detailed-code-analysis)
5. [Security Architecture](#security-architecture)
6. [Database Layer](#database-layer)

---

## 🏗️ The Big Picture: MVC Architecture

Your backend is a classic **Spring Boot application** that follows the **Model-View-Controller (MVC)** design pattern. Think of it as a well-organized kitchen:

- **🍽️ Controller**: The waiter who takes the order from the customer (the frontend). They don't cook; they just pass the order to the kitchen.
- **👨‍🍳 Service**: The head chef who knows the recipes (the business logic). They take the order from the waiter and tell the kitchen staff what to do.
- **📦 Repository**: The kitchen staff who get the ingredients from the pantry (the database). They know how to fetch and store things.
- **🥘 Model (Entity)**: The ingredients themselves (the data). These are simple Java objects that represent what's in your database.

---

## 🔧 Spring Boot Core Concepts

### 🫘 What are Beans?
**Beans** are objects that are managed by the Spring container. Spring creates, configures, and manages their lifecycle.

```java
@Component  // This makes the class a Spring Bean
@Service    // Specialized @Component for service layer
@Repository // Specialized @Component for data access layer
@Controller // Specialized @Component for web layer
```

### 🏭 Bean Factory vs Application Context
- **Bean Factory**: Basic container that provides dependency injection
- **Application Context**: Advanced container with additional features like event propagation, internationalization

### 🎯 Dependency Injection (DI)
Spring automatically provides dependencies that a class needs instead of the class creating them itself.

**Types of Dependency Injection:**

1. **Constructor Injection** (Recommended ✅)
```java
@Service
public class ProjectService {
    private final ProjectRepo projectRepo;  // Final = immutable
    
    // Constructor Injection - Spring automatically injects dependencies
    public ProjectService(ProjectRepo projectRepo) {
        this.projectRepo = projectRepo;
    }
}
```

2. **Field Injection** (Not recommended ❌)
```java
@Service
public class ProjectService {
    @Autowired  // Spring injects directly into field
    private ProjectRepo projectRepo;
}
```

### 📏 Bean Scopes
- **Singleton** (Default): One instance per Spring container
- **Prototype**: New instance every time requested
- **Request**: One instance per HTTP request
- **Session**: One instance per HTTP session

---

## 📖 The Complete Story: Frontend to Database

### Scene 1: 👤 The Frontend (The Customer)

An admin user is on the "Create Project" page in your React app. They fill in a form with:
- **Title**: "New Marketing Campaign"
- **Description**: "A project to launch our new product."
- **Manager**: They select a user to be the project manager.

When they click "Create Project", the frontend sends an **HTTP POST request**:

```javascript
// Frontend request
const response = await axios.post('http://localhost:8080/api/project/create-project', {
    title: "New Marketing Campaign",
    description: "A project to launch our new product.",
    managerId: 5
}, {
    headers: {
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIs...' // JWT Token
    }
});
```

### Scene 2: 🛡️ The Bouncer (The Security Filter)

**File**: `JwtFilter.java`

```java
@Component  // Makes this a Spring Bean
public class JwtFilter implements Filter {
    
    // Constructor Injection - Spring injects these dependencies
    public JwtFilter(JwtAuthValidate validate, ObjectMapper objectMapper) {
        this.validate = validate;
        this.objectMapper = objectMapper;
    }
    
    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        
        HttpServletRequest req = (HttpServletRequest) request;
        String path = req.getRequestURI();
        
        // ✅ Allow public endpoints (register, login)
        if (path.equals("/api/user/register") || path.equals("/api/user/login")) {
            chain.doFilter(request, response);  // Skip authentication
            return;
        }
        
        // 🔍 Extract JWT token from Authorization header
        String authHeader = req.getHeader("Authorization");
        
        try {
            // 🎫 Validate the JWT token
            JwtUserInfo userInfo = validate.validation(authHeader);
            
            // 🔐 Set Spring Security context with user's role
            List<SimpleGrantedAuthority> authorities = List.of(
                new SimpleGrantedAuthority("ROLE_" + userInfo.getRole().name())
            );
            
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                userInfo.getUsername(), null, authorities
            );
            
            SecurityContextHolder.getContext().setAuthentication(auth);
            chain.doFilter(request, response);  // Continue to controller
            
        } catch (RuntimeException ex) {
            // ❌ Return error response for invalid token
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            
            CommonDto<String> errorResponse = new CommonDto<>(ex.getMessage(), null, false);
            String json = objectMapper.writeValueAsString(errorResponse);
            response.getWriter().write(json);
        }
    }
}
```

**Key Annotations Explained:**
- `@Component`: Tells Spring "manage this class as a bean"
- `implements Filter`: Makes this a servlet filter that intercepts HTTP requests

### Scene 3: 🍽️ The Waiter (The Controller)

**File**: `ProjectController.java`

```java
@RestController  // @Controller + @ResponseBody (returns JSON, not HTML views)
@RequestMapping("/api/project")  // Base URL mapping for all methods
public class ProjectController {
    
    private final ProjectService projectService;  // Final = immutable after construction
    
    // 🏗️ Constructor Injection (Best Practice)
    // Spring automatically finds ProjectService bean and injects it
    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }
    
    // 🔒 Method-level security - only ADMIN can create projects
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/create-project")  // Maps to POST /api/project/create-project
    public ResponseEntity<CommonDto<ProjectResponseDTO>> createProject(
        @Valid @RequestBody ProjectRequestDTO projectRequest  // Auto-converts JSON to DTO
    ) {
        try {
            // 🎯 Delegate business logic to service layer
            Project createdProject = projectService.createProject(projectRequest);
            
            // 📦 Convert Entity to DTO for response
            ProjectResponseDTO responseDTO = new ProjectResponseDTO(createdProject);
            
            // ✅ Return success response with HTTP 201 Created
            return ResponseEntity.created(null)
                .body(new CommonDto<>(
                    "Project created successfully!", 
                    responseDTO, 
                    true
                ));
                
        } catch (IllegalArgumentException e) {
            // ❌ Business logic error - return 400 Bad Request
            return ResponseEntity.badRequest()
                .body(new CommonDto<>(e.getMessage(), null, false));
                
        } catch (Exception e) {
            // 💥 Unexpected error - return 500 Internal Server Error
            return ResponseEntity.status(500)
                .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
        }
    }
    
    // 🔍 Get project by ID - accessible to PROJECT_MANAGER, DEVELOPER, ADMIN
    @PreAuthorize("hasAnyRole('PROJECT_MANAGER', 'DEVELOPER', 'ADMIN')")
    @GetMapping("/get-project/{projectId}")
    public ResponseEntity<CommonDto<ProjectResponseDTO>> getProjectById(
        @PathVariable Long projectId  // Extract {projectId} from URL path
    ) {
        try {
            ProjectResponseDTO project = projectService.getProjectById(projectId);
            
            if (project == null) {
                return ResponseEntity.notFound().build();  // 404 Not Found
            }
            
            return ResponseEntity.ok()
                .body(new CommonDto<>("Project fetched successfully!", project, true));
                
        } catch (Exception e) {
            return ResponseEntity.status(500)
                .body(new CommonDto<>("Something went wrong: " + e.getMessage(), null, false));
        }
    }
}
```

**Key Annotations Explained:**
- `@RestController`: Combines `@Controller` + `@ResponseBody` (returns JSON responses)
- `@RequestMapping("/api/project")`: All methods in this controller start with this URL
- `@PostMapping("/create-project")`: Handle POST requests to `/api/project/create-project`
- `@PreAuthorize("hasRole('ADMIN')")`: Spring Security - only users with ADMIN role can access
- `@Valid @RequestBody`: Automatically validate and convert JSON to Java object
- `@PathVariable`: Extract variables from URL path (e.g., `/project/{id}`)

### Scene 4: 👨‍🍳 The Head Chef (The Service)

**File**: `ProjectService.java`

```java
@Service  // Specialized @Component for business logic layer
public class ProjectService {
    
    // 🏗️ Constructor Injection - All dependencies injected through constructor
    private final ProjectRepo projectRepo;    // Data access for projects
    private final UserRepo uRepo;            // Data access for users  
    private final CurrUserUtil cUser;        // Utility to get current logged-in user
    
    public ProjectService(ProjectRepo projectRepo, UserRepo uRepo, CurrUserUtil cUser) {
        this.projectRepo = projectRepo;
        this.uRepo = uRepo;
        this.cUser = cUser;
    }
    
    // 🎯 Business Logic Method
    public Project createProject(ProjectRequestDTO requestDTO) {
        
        // 🔍 Input Validation
        if (requestDTO == null) {
            throw new IllegalArgumentException("ProjectRequestDTO cannot be null");
        }
        if (requestDTO.getTitle() == null || requestDTO.getTitle().isEmpty()) {
            throw new IllegalArgumentException("Project title cannot be null or empty");
        }
        if (requestDTO.getManagerId() == null) {
            throw new IllegalArgumentException("Project manager ID cannot be null");
        }
        
        // 👤 Fetch and validate manager from database
        User manager = uRepo.findById(requestDTO.getManagerId())
            .orElseThrow(() -> new IllegalArgumentException(
                "Manager with ID " + requestDTO.getManagerId() + " not found"
            ));
            
        // 🔒 Business rule: Only PROJECT_MANAGER role can manage projects
        if (manager.getRole() != RoleType.PROJECT_MANAGER) {
            throw new IllegalArgumentException("Assigned user is not a Project Manager");
        }
        
        // 🔍 Check for duplicate project titles
        Project existingProject = projectRepo.findByTitle(requestDTO.getTitle());
        if (existingProject != null) {
            throw new IllegalArgumentException(
                "Project with title '" + requestDTO.getTitle() + "' already exists"
            );
        }
        
        // 🏗️ Create new Project entity
        Project project = new Project();
        project.setTitle(requestDTO.getTitle());
        project.setDescription(requestDTO.getDescription());
        project.setManager(manager);
        
        // 📦 Get developers if provided
        if (requestDTO.getDeveloperIds() != null && !requestDTO.getDeveloperIds().isEmpty()) {
            List<User> developers = uRepo.findAllById(requestDTO.getDeveloperIds());
            project.setDevelopers(developers);
        }
        
        // 💾 Save to database and return
        return projectRepo.save(project);
    }
    
    // 🔍 Get project with authorization checks
    public ProjectResponseDTO getProjectById(Long id) {
        if (id == null) {
            throw new IllegalArgumentException("Project ID cannot be null");
        }
        
        // 📦 Fetch project from database
        Project project = projectRepo.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Project with ID " + id + " not found"));
        
        // 🔐 Authorization: Check if current user can access this project
        String currentUser = cUser.getCurrUser();  // Get from Spring Security context
        User user = uRepo.findByName(currentUser)
            .orElseThrow(() -> new IllegalArgumentException("Current user not found"));
        
        boolean isManager = project.getManager().getName().equals(currentUser);
        boolean isDeveloper = project.getDevelopers().stream()
            .anyMatch(dev -> dev.getName().equals(currentUser));
        boolean isAdmin = user.getRole() == RoleType.ADMIN;
        
        // ❌ Access denied if user is not related to project and not admin
        if (!(isManager || isDeveloper || isAdmin)) {
            throw new IllegalArgumentException("You are not authorized to view this project");
        }
        
        // ✅ Convert Entity to DTO and return
        return new ProjectResponseDTO(project);
    }
}
```

**Key Annotations Explained:**
- `@Service`: Specialized `@Component` for business logic
- Constructor parameters automatically injected by Spring
- Business logic validation and authorization
- Repository calls for database operations

### Scene 5: 📦 The Kitchen Staff (The Repository)

**File**: `ProjectRepo.java`

```java
// 🏪 Repository Interface - Spring Data JPA automatically implements this
public interface ProjectRepo extends JpaRepository<Project, Long> {
    
    // 🔍 Custom query method - Spring auto-generates implementation
    // Finds project by title field
    Project findByTitle(String title);
    
    // 📝 Spring Data JPA automatically provides these methods:
    // - save(Project project)           - Save/update project
    // - findById(Long id)               - Find by primary key
    // - findAll()                       - Get all projects
    // - deleteById(Long id)             - Delete by primary key
    // - findAllById(Iterable<Long> ids) - Find multiple by IDs
    
    // 💡 You can add custom queries like:
    // List<Project> findByManagerName(String managerName);
    // List<Project> findByTitleContaining(String keyword);
    // @Query("SELECT p FROM Project p WHERE p.manager.role = :role")
    // List<Project> findByManagerRole(@Param("role") RoleType role);
}
```

**Key Points:**
- `extends JpaRepository<Project, Long>`: Provides CRUD operations automatically
- Spring Data JPA generates implementation at runtime
- Custom query methods by naming convention
- `@Query` annotation for complex queries

### Scene 6: 🥘 The Ingredients (The Entity/Model)

**File**: `Project.java`

```java
@Entity  // JPA annotation - maps this class to database table
@Data    // Lombok - generates getters, setters, toString, equals, hashCode
@NoArgsConstructor    // Lombok - generates default constructor
@AllArgsConstructor   // Lombok - generates constructor with all fields
@Builder             // Lombok - generates builder pattern
public class Project {
    
    @Id  // Primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // Auto-increment
    private Long id;
    
    private String title;        // VARCHAR column
    private String description;  // VARCHAR/TEXT column
    
    // 🔗 Many projects can have one manager (Many-to-One relationship)
    @ManyToOne
    @JoinColumn(name = "manager_id")  // Foreign key column name
    private User manager;
    
    // 🔗 One project can have many tasks (One-to-Many relationship)
    @OneToMany(
        mappedBy = "project",     // Field name in Task entity
        cascade = CascadeType.ALL, // Operations cascade to tasks
        orphanRemoval = true      // Delete tasks when removed from project
    )
    private List<Task> tasks;
    
    // 🔗 One project can have many sprints (One-to-Many relationship)
    @OneToMany(
        mappedBy = "project",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<Sprint> sprints;
    
    // 🔗 Many projects can have many developers (Many-to-Many relationship)
    @ManyToMany(mappedBy = "projects")  // Refers to 'projects' field in User entity
    private List<User> developers;
}
```

**Key Annotations Explained:**
- `@Entity`: Makes this a JPA entity (database table)
- `@Id`: Primary key field
- `@GeneratedValue`: Auto-increment strategy
- `@ManyToOne`: Many projects → one manager
- `@OneToMany`: One project → many tasks/sprints
- `@ManyToMany`: Many projects ↔ many developers
- `@JoinColumn`: Specifies foreign key column
- `mappedBy`: Indicates the owning side of relationship

---

## 🔐 Security Architecture

### JWT Token Flow

```java
// 1. User logs in
@PostMapping("/login")
public ResponseEntity<CommonDto<String>> loginUser(@RequestBody LoginDto loginDto) {
    // Validate credentials
    String token = userService.loginUser(loginDto);
    return ResponseEntity.ok(new CommonDto<>("Login successful!", token, true));
}

// 2. JWT Utility creates token
@Component
public class JwtUtil {
    
    @Value("${jwt.secret}")  // Injects value from application.properties
    private String secret;
    
    public String createToken(String username, String email, RoleType role) {
        return Jwts.builder()
            .setSubject(username)           // Username in token
            .claim("role", role.name())     // User role in token
            .claim("email", email)          // Email in token
            .setIssuedAt(new Date())        // Token creation time
            .setExpiration(new Date(System.currentTimeMillis() + expireTime)) // Expiry
            .signWith(getSigningKey(), SignatureAlgorithm.HS256)  // Sign token
            .compact();
    }
}

// 3. Every request validated by JwtFilter
// 4. Spring Security context set with user info
// 5. Controllers check authorization with @PreAuthorize
```

### Security Configuration

```java
@Configuration  // Spring configuration class
@EnableWebSecurity  // Enable Spring Security
@EnableGlobalMethodSecurity(prePostEnabled = true)  // Enable @PreAuthorize annotations
public class SecurityConfig {
    
    @Bean  // Creates a Spring Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())  // Disable CSRF for REST APIs
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(POST, "/api/user/register", "/api/user/login").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
```

---

## 🏪 Database Layer

### Database Configuration

```properties
# application.properties
spring.datasource.url=jdbc:mysql://localhost:3306/AgileDatabase
spring.datasource.username=root
spring.datasource.password=cdac
spring.jpa.hibernate.ddl-auto=update  # Auto-create/update tables
spring.jpa.show-sql=true              # Show SQL queries in console
```

### Entity Relationships

```
User Entity:
┌─────────────────────────┐
│ User                    │
├─────────────────────────┤
│ + id: Long              │
│ + name: String          │
│ + email: String         │
│ + role: RoleType        │
│ + managedProjects: List │  ──┐
│ + assignedTasks: List   │    │
│ + projects: List        │  ──┼──┐
└─────────────────────────┘    │  │
                               │  │
Project Entity:                │  │
┌─────────────────────────┐    │  │
│ Project                 │    │  │
├─────────────────────────┤    │  │
│ + id: Long              │    │  │
│ + title: String         │    │  │
│ + manager: User         │ ←──┘  │
│ + developers: List      │ ←─────┘
│ + tasks: List           │ ──┐
│ + sprints: List         │   │
└─────────────────────────┘   │
                              │
Task Entity:                  │
┌─────────────────────────┐   │
│ Task                    │   │
├─────────────────────────┤   │
│ + id: Long              │   │
│ + title: String         │   │
│ + project: Project      │ ←─┘
│ + assignedTo: User      │
└─────────────────────────┘
```

---

## 📊 Response Flow Summary

```
Mouse Click
       ↓
OnClick event (Event handler) 
       ↓
callback function do call (api call)
       ↓
1. JwtFilter (Security Check)
       ↓
2. Controller (HTTP Mapping)
       ↓
3. Service (Business Logic)
       ↓
4. Repository (Database Access)
       ↓
5. Database (MySQL)
       ↓
6. Entity (Database Record)
       ↓
7. DTO (Response Object)
       ↓
8. Controller (HTTP Response)
       ↓
Frontend Response
```

## 🔧 Key Spring Boot Features Used

1. **🏗️ Dependency Injection**: Automatic object creation and wiring
2. **🫘 Bean Management**: Spring manages object lifecycle
3. **🔐 Security**: JWT-based authentication and authorization
4. **📦 Data Access**: Spring Data JPA for database operations
5. **🌐 Web Layer**: REST controllers for HTTP endpoints
6. **⚙️ Configuration**: Properties and configuration management
7. **🔄 AOP**: Aspect-oriented programming for cross-cutting concerns

---

## 🎯 Best Practices Implemented

1. **Constructor Injection**: Immutable dependencies
2. **DTO Pattern**: Separate internal models from API models
3. **Exception Handling**: Proper error responses
4. **Security**: Role-based access control
5. **Validation**: Input validation at multiple layers
6. **Separation of Concerns**: Clear MVC layers

This architecture provides a solid, scalable, and maintainable foundation for your agile project management system! 🚀

