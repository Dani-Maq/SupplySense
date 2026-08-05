package com.inventory.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.inventory.entity.Supplier;
import com.inventory.repository.SupplierRepository;

@Service
public class SupplierService 
{
	private final SupplierRepository supplierRepository;

	public SupplierService(SupplierRepository supplierRepository) 
	{	
		this.supplierRepository = supplierRepository;
	}
	
	public List<Supplier> getAllSuppliers()
	{
		return supplierRepository.findAll();		
	}
	
	public Supplier getSupplierById(Long id)
	{
		return supplierRepository.findById(id).orElseThrow(()->new RuntimeException("Supplier not found: "+id));
	}
	public Supplier createSupplier(Supplier supplier)
	{
		return supplierRepository.save(supplier);
	}
	
	public Supplier updateSupplier(Long id,Supplier updated)
	{
		Supplier existing = getSupplierById(id);
		existing.setName(updated.getName());
		existing.setAddress(updated.getAddress());
		existing.setLeadTimeDays(updated.getLeadTimeDays());
		existing.setContactEmail(updated.getContactEmail());
		existing.setPhone(updated.getPhone());
		return supplierRepository.save(existing);
	}
	public void deleteSupplier(Long id)
	{
		supplierRepository.deleteById(id);
		
	}	

}