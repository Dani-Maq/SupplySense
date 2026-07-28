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

import com.inventory.entity.PurchaseOrder;
import com.inventory.service.PurchaseOrderService;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins="*")
public class PurchaseOrderController 
{
	public final PurchaseOrderService orderService;

	public PurchaseOrderController(PurchaseOrderService orderService) 
	{
        this.orderService = orderService;
    }
	
	@GetMapping
	public List<PurchaseOrder> getAll()
	{
		return orderService.getAllOrders();
	}
	
	@GetMapping("/{id}")
	public ResponseEntity<PurchaseOrder> getById(@PathVariable Long id)
	{
		return ResponseEntity.ok(orderService.getOrderById(id));
	}
	
	@PostMapping
	public ResponseEntity<PurchaseOrder> create(@RequestBody PurchaseOrder order)
	{
		return ResponseEntity.ok(orderService.createOrder(order));
	}
	
	@PutMapping("/{id}/status")
	public ResponseEntity<PurchaseOrder> updateStatus(@PathVariable Long id,@RequestBody Map<String,String> body)
	{
		PurchaseOrder.Status status=PurchaseOrder.Status.valueOf(body.get("status"));
		return ResponseEntity.ok(orderService.updateStatus(id, status));
	}
	
	@PostMapping("/{id}/receive")
	public ResponseEntity<PurchaseOrder> markDelivered(@PathVariable Long id)
	{
		return ResponseEntity.ok(orderService.markDelivered(id));
	}
	
	@GetMapping("/status/{status}")
	public List<PurchaseOrder> getByStatus(@PathVariable PurchaseOrder.Status status)
	{
		return orderService.getOrderByStatus(status);
	}	
	@DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) 
	{
        orderService.deleteOrder(id);
        return ResponseEntity.noContent().build();
    }

}
