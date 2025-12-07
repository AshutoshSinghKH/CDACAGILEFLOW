# Agile-Java Backend: Interview Q&A Cheat Sheet

This file summarizes OOP usage, database connection, normalization, data integrity, security/CORS, typical API errors, and includes quick “guess the output” and pattern program examples—backed by exact references from your project.

Tech stack summary
- Java 17, Spring Boot 3.2
- Spring Web, Spring Data JPA, Spring Security, Bean Validation
- MySQL (prod), H2 (runtime/test)
- JWT for stateless auth

Project structure (key parts)
- Controllers: src/main/java/com/major/Agile/Controllers
- Services: src/main/java/com/major/Agile/Service
- Repositories: src/main/java/com/major/Agile/Repository
- Entities + Enums: src/main/java/com/major/Agile/Entity
- Security + CORS + Filters: src/main/java/com/major/Agile/Config, src/main/java/com/major/Agile/Filter
- Configurations: src/main/resources/application.properties

1) OOP concepts: what and where used
1. Encapsulation
- Private fields with access via getters/setters (via Lombok @Data). Example (User entity):
  File: src/main/java/com/major/Agile/Entity/User.java
  ```java
  @Entity
  @Data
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
  }
  ```

2. Abstraction
- Repository interfaces abstract persistence logic using JpaRepository:
  File: src/main/java/com/major/Agile/Repository/ProjectRepo.java
  ```java
  public interface ProjectRepo extends JpaRepository<Project, Long> {
      Project findByTitle(String title);
  }
  ```

3. Polymorphism
- The Servlet Filter interface’s doFilter is overridden in JwtFilter; Spring DI injects beans by interface/type:
  File: src/main/java/com/major/Agile/Filter/JwtFilter.java
  ```java
  @Component
  public class JwtFilter implements Filter {
      @Override
      public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
              throws IOException, ServletException {
          // token validation, set SecurityContext, chain.doFilter
      }
  }
  ```

4. Composition (dominant design)
- Entities reference each other via relations: Project has Tasks/Sprints; User manages Projects; Users join Projects via join table.
  File: src/main/java/com/major/Agile/Entity/Project.java
  ```java
  @ManyToOne
  @JoinColumn(name = "manager_id")
  private User manager;

  @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<Task> tasks;

  @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<Sprint> sprints;

  @ManyToMany(mappedBy = "projects")
  private List<User> developers;
  ```

5. Inheritance
- Minimal by design; favor composition + interfaces. Enums (RoleType, TaskStatus, SprintStatus) model state safely.

2) Database connection: how it’s done
- Dependencies (pom.xml):
  ```xml
  <dependency>
      <groupId>com.mysql</groupId>
      <artifactId>mysql-connector-j</artifactId>
      <version>8.0.33</version>
  </dependency>
  <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
  </dependency>
  ```
- Configuration (application.properties):
  File: src/main/resources/application.properties
  ```properties
  spring.datasource.url=jdbc:mysql://localhost:3306/AgileDatabase
  spring.datasource.username=root
  spring.datasource.password=cdac

  spring.jpa.hibernate.ddl-auto=update
  spring.jpa.show-sql=true
  spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
  ```
- Entities annotated with @Entity and relationships map to tables. Repositories extend JpaRepository for CRUD.
- Spring Boot auto-configures DataSource and Hibernate based on these properties.

3) Data integrity: how it’s maintained
A. Database-level
- Unique + not-null constraints:
  ```java
  @Column(unique = true, nullable = false)
  private String email;
  ```
- Referential integrity with JPA relationships: ManyToOne/OneToMany/ManyToMany; join table ensures valid linkages; cascade + orphanRemoval maintain consistency.

B. Application-level
- Validation, duplicate checks, and role-based authorization in services:
  File: src/main/java/com/major/Agile/Service/UserService.java
  ```java
  if (uRepo.findByEmail(request.getEmail()).isPresent()) {
      throw new RuntimeException("User with this email already exists");
  }
  ```
- Access rules (e.g., only ADMIN can update/delete projects; PM can add developers):
  File: src/main/java/com/major/Agile/Service/ProjectService.java
  ```java
  if(user.getRole() != RoleType.ADMIN) {
      throw new IllegalArgumentException("You are not authorized to update this project");
  }
  ```
- JWT-based authentication and Spring Security authorization (see SecurityConfig and JwtFilter).

4) Normalization: what, which form, and how
- What is normalization: Structuring tables to eliminate redundancy and anomalies. For OLTP, up to 3NF is typical.
- Your schema achieves:
  - 1NF: Atomic columns; separate tables for Users, Projects, Tasks, Sprints.
  - 2NF: No partial dependency (PKs are single-column IDs; join tables’ composite keys fully determine the row).
  - 3NF: Non-key attributes depend only on the key (e.g., Project.title/description depend on Project.id; Task.status depends on Task.id).
- Many-to-many (User–Project) is modeled via a dedicated join table (normalized approach):
  File: src/main/java/com/major/Agile/Entity/User.java
  ```java
  @ManyToMany
  @JoinTable(
      name = "DeveloperProjects",
      joinColumns = @JoinColumn(name = "developer_id"),
      inverseJoinColumns = @JoinColumn(name = "project_id")
  )
  private List<Project> projects;
  ```
- How we reached it: Identify entities/attributes from requirements, extract relationships (1..*, M..N), add constraints (unique email), model finite states with enums.
- Typical issue encountered: Duplicate developer assignment; solved by checking contains() before add and throwing an error if already assigned (ProjectService.addDeveloperToProject).

5) Security and CORS: how it works
- Security filter chain with stateless JWT auth and CORS configured:
  File: src/main/java/com/major/Agile/Config/SecurityConfig.java
  ```java
  http
    .cors(cors -> cors.configurationSource(corsConfigurationSource()))
    .csrf(csrf -> csrf.disable())
    .authorizeHttpRequests(auth -> auth
         .requestMatchers(HttpMethod.POST, "/api/user/register", "/api/user/login").permitAll()
         .requestMatchers("/api/admin/**").hasRole("ADMIN")
         .anyRequest().authenticated())
    .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
    .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
  ```
- Allowed origins, methods, headers, and credentials:
  ```java
  configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000", "http://localhost:5170"));
  configuration.setAllowedMethods(Arrays.asList("GET","POST","PUT","DELETE","OPTIONS"));
  configuration.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "Accept", "Origin", "User-Agent"));
  configuration.setAllowCredentials(true);
  ```
- JwtFilter validates token and sets SecurityContext; returns 401 for invalid/missing tokens.

6) Typical API errors and HTTP status mapping (interview-ready)
- 2xx Success
  - 200 OK: successful GET/POST (login returns 200 with token).
  - 201 Created: resource created (ProjectController.createProject uses ResponseEntity.created).
- 3xx Redirection
  - Not used for API responses here (browser-level redirects only).
- 4xx Client errors
  - 400 Bad Request: invalid input/DTO, duplicate email/title, missing fields.
  - 401 Unauthorized: missing/invalid JWT; wrong credentials during login.
  - 403 Forbidden: authenticated but not allowed (role checks fail—e.g., non-admin updating project).
  - 404 Not Found: resource not found (user/project not found).
- 5xx Server errors
  - 500 Internal Server Error: unhandled exceptions/DB issues.

Common scenarios (in your project terms)
- Login failed (wrong password) → 401 Unauthorized (UserController maps RuntimeException to 401 for /login).
- Login user not found → 404 Not Found (thrown in service; typically mapped to 404/400 by controller handling).
- Access protected API without token → 401 Unauthorized (JwtFilter rejects).
- Access admin-only API as non-admin → 403 Forbidden.
- CORS error in browser → Frontend origin not included in SecurityConfig allowed origins; fix by adding origin.
- DB connection refused/auth error → 500 from server; verify spring.datasource.* configs and DB status.

7) “Guess the output” quick examples
A. Pre/post increment
```java
int a = 1;
System.out.println(a++ + ++a); // 1 + 3 = 4
System.out.println(a);         // 3
```
Output:
```
4
3
```

B. String pool vs new
```java
String s1 = "java";
String s2 = "java";
String s3 = new String("java");
System.out.println(s1 == s2);        // true
System.out.println(s1 == s3);        // false
System.out.println(s1.equals(s3));   // true
```

C. try/finally with return
```java
static int f() {
  try { return 1; }
  finally { return 2; }
}
System.out.println(f()); // 2
```

8) Pattern program (Java)
Right-angled triangle pattern
```java
public class Pattern {
  public static void main(String[] args) {
    int n = 5;
    for (int i = 1; i <= n; i++) {
      for (int j = 1; j <= i; j++) {
        System.out.print("*");
      }
      System.out.println();
    }
  }
}
```
Output:
```
*
**
***
****
*****
```

9) Exact places you can quote in interviews
- OOP encapsulation: User.java (private fields + Lombok)
- Composition/relations: Project.java, Task.java, Sprint.java, User.java ManyToMany join table
- Abstraction: ProjectRepo.java, UserRepo.java
- Polymorphism: JwtFilter implements Filter and overrides doFilter
- Security setup + CORS: SecurityConfig.java
- Auth & JWT: JwtFilter.java, JwtUtil.java (token creation), properties (expireTime, jwt.secret)
- Validation/integrity: UserService.java (dup checks), ProjectService.java (role checks, authorization), Controller responses with ResponseEntity/CommonDto

10) Short “How I explain in interview” script
- OOP: “We modeled the domain using composition-first design. Entities are encapsulated with private fields and Lombok getters/setters. Repositories provide abstraction through JpaRepository. We used interface polymorphism via Spring DI and a custom JwtFilter implementing the Servlet Filter interface.”
- DB connection: “Spring Boot auto-configures the DataSource using application.properties. We use Spring Data JPA with MySQL driver; entities map to tables and repositories handle CRUD without boilerplate SQL.”
- Integrity: “We enforce uniqueness (email), define strong relationships with cascades and orphanRemoval, and validate inputs plus roles in services before persistence. Authentication uses JWT; authorization checks are in SecurityConfig and services for sensitive actions.”
- Normalization: “The schema is designed to 3NF: separate tables for Users/Projects/Tasks/Sprints; many-to-many via a join table; enums for finite states. This reduces redundancy and prevents anomalies.”
- Errors: “We return 400 for validation issues, 401 for bad/missing tokens or wrong credentials, 403 for role-based denials, 404 for missing resources, and 500 for server errors. CORS is configured to allow specific frontend origins.”

— End —
