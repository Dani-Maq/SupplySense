package com.inventory.controller;

import java.util.List;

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

import com.inventory.entity.Supplier;
import com.inventory.service.SupplierService;

@RestController
@RequestMapping("/api/suppliers")
@CrossOrigin(origins="*")
public class SupplierController 
{
	public final SupplierService supplierService;
	public SupplierController(SupplierService supplierService) 
	{
        this.supplierService = supplierService;
    }
	
	@GetMapping
	public List<Supplier> getAll()
	{
		return supplierService.getAllSuppliers();
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<Supplier> getById(@PathVariable Long id)
	{
		return ResponseEntity.ok(supplierService.getSupplierById(id));		
	}
	
	@PostMapping
	public ResponseEntity<Supplier> create(@RequestBody Supplier supplier)
	{
		return ResponseEntity.ok(supplierService.createSupplier(supplier));
	}
	
	@PutMapping("/{id}")
	public ResponseEntity<Supplier> update(@PathVariable Long id,@RequestBody Supplier supplier)
	{
		return ResponseEntity.ok(supplierService.updateSupplier(id, supplier));
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id)
	{
		supplierService.deleteSupplier(id);
		return ResponseEntity.noContent().build();
	}
}
