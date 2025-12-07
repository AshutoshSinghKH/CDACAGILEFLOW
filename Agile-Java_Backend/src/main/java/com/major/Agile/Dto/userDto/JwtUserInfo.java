package com.major.Agile.Dto.userDto;




import com.major.Agile.Entity.Enum.RoleType;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class JwtUserInfo {
	@NotBlank(message = "Username cannot be blank")
    private String username;
	@NotNull(message = "Email cannot be blank")
    private RoleType role;
    
}
