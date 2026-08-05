package com.inventory.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.inventory.entity.User;
import com.inventory.service.AuthService;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController 
{
	private final AuthService authService;

	public AuthController(AuthService authService) 
	{
		this.authService = authService;
	}
	
	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody Map<String,String> body)
	{
		try 
		{
			 User user = authService.login(body.get("username"),body.get("password"));
			 return ResponseEntity.ok(Map.of("id",user.getId(),"username", user.getUsername(),"role",user.getRole().name()));
		}
		catch (RuntimeException e) 
		{
            return ResponseEntity.status(401).body(Map.of("error", e.getMessage()));
        }
	}
	
	@GetMapping("/users")
	public List<User> getAllUsers()
	{
		return authService.getAllUsers();
	}
	
	@PostMapping("/users")
	public ResponseEntity<User> createUser(@RequestBody User user)
	{
		return ResponseEntity.ok(authService.createUser(user));
	}
	
	@PutMapping("/users/{id}/role")
	public ResponseEntity<User> updateRole(@PathVariable Long id, @RequestBody Map<String, String> body)
	{
		User.Role role = User.Role.valueOf(body.get("role"));
        return ResponseEntity.ok(authService.updateRole(id, role));
	}
	
	@DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) 
	{
        authService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

}
