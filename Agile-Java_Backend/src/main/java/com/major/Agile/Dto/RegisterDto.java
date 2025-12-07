package com.major.Agile.Dto;

//import com.major.Agile.Entity.Role;
import com.major.Agile.Entity.Enum.Gender;
import com.major.Agile.Entity.Enum.RoleType;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class RegisterDto {
	@NotBlank(message = "Name is required")
    private String name;
	@NotBlank(message = "password is required")
    private String password;
	@Email(message = "Email should be valid")
    private String email;
	@NotNull(message = "Role is required")
    private RoleType role;
	@NotNull(message = "Gender is required")
    private Gender gender;
}
