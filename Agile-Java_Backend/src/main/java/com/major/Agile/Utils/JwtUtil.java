package com.major.Agile.Utils;




import java.security.Key;
import java.util.Date;


import org.springframework.stereotype.Service;

//import com.major.Agile.Entity.Role;
import com.major.Agile.Entity.Enum.RoleType;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;

//import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;


@Service

public class JwtUtil{
	
	//expire time from application properties
	@Value("${expireTime}")
	private  long expireTime;
	
	// secret key from application properties
	@Value("${jwt.secret}")
	private String secret;
	
	
	// making it more strong and complicated ! by Keys!,
	private Key getSigningKey() {
		return Keys.hmacShaKeyFor(secret.getBytes());
	}
	
	// creating token!
	public String createToken(String username , String email , RoleType role) {
		
		String token = Jwts.builder().setSubject(username).claim("email", email).claim("role", role.name())
				.setIssuedAt(new Date())
				.setExpiration(new Date (System.currentTimeMillis()+ expireTime))
				.signWith(getSigningKey(),SignatureAlgorithm.HS256)	
				.compact();
				
		return token;		
						
				
		
	}
}