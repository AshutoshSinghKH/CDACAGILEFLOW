package com.major.Agile.Filter;

import org.springframework.stereotype.Component;


import java.io.IOException;

import java.util.List;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.major.Agile.Dto.CommonDto;
import com.major.Agile.Dto.userDto.JwtUserInfo;
import com.major.Agile.Utils.JwtAuthValidate;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;


@Component
public class JwtFilter implements Filter{
	
	
	private final JwtAuthValidate validate;
	
	private final ObjectMapper objectMapper;
	
	
	public JwtFilter(JwtAuthValidate validate ,ObjectMapper objectMapper ) {
		this.validate = validate;
		this.objectMapper=objectMapper;
		
	}
	

	@Override
	public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
	        throws IOException, ServletException {

	    HttpServletRequest req = (HttpServletRequest) request;
	    HttpServletResponse res = (HttpServletResponse) response;

	    String path = req.getRequestURI();
	    System.out.println("Request path: " + path); // Debug line

	    // Allow unauthenticated paths
		if (path.equals("/api/user/register") || path.equals("/api/user/login")) {
			System.out.println("Allowing unauthenticated access to: " + path); // Debug line
			chain.doFilter(request, response);
			return;
		}

	    String authHeader = req.getHeader("Authorization");

	    JwtUserInfo userInfo;

	    try {
	        userInfo = validate.validation(authHeader);
	    } catch (RuntimeException ex) {
	        res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
	        res.setContentType("application/json");

	        CommonDto<String> errorResponse = new CommonDto<>(ex.getMessage(), null, false);
	        String json = objectMapper.writeValueAsString(errorResponse);
	        res.getWriter().write(json);
	        return;
	    }

	    if (userInfo == null) {
	        res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
	        res.setContentType("application/json");
	        CommonDto<String> errorResponse = new CommonDto<>("Invalid token", null, false);
	        String json = objectMapper.writeValueAsString(errorResponse);
	        res.getWriter().write(json);
	        return;
	    }

	    // Set Spring Security context
	    List<SimpleGrantedAuthority> authorities = List.of(
	            new SimpleGrantedAuthority("ROLE_" + userInfo.getRole().name())
	    );

	    UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
	            userInfo.getUsername(), null, authorities);

	    SecurityContextHolder.getContext().setAuthentication(auth);
	    chain.doFilter(request, response);
	}

		
		
		
	
}