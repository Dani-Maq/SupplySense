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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.inventory.entity.Item;
import com.inventory.service.ItemService;

@RestController
@RequestMapping("/api/items")
@CrossOrigin(origins="*")
public class ItemController 
{
	private final ItemService itemService;
	
	public ItemController(ItemService itemService) 
	{
        this.itemService = itemService;
    }
	@GetMapping
	public List<Item> getAll()
	{
		return itemService.getAllItems();
	}

	@GetMapping("/{id}")
	public ResponseEntity<Item> getById(@PathVariable Long id)
	{
		return ResponseEntity.ok(itemService.getItemById(id));
	}
	
	@GetMapping("/search")
	public List<Item> search(@RequestParam String name)
	{
		return itemService.searchItems(name);
	}
	
	@GetMapping("/low-stock")
	public List<Item> getLowStock()
	{
		return itemService.getLowStockItems();
	}
	
	@PostMapping
	public ResponseEntity<Item> create(@RequestBody Item item)
	{
		return ResponseEntity.ok(itemService.createItem(item));
	}
	
	@PutMapping("/{id}")
	public ResponseEntity<Item> update(@PathVariable Long id, @RequestBody Item item)
	{
		return ResponseEntity.ok(itemService.updateItem(id, item));		
	}
	
	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id)
	{
		itemService.deleteItem(id);
		return ResponseEntity.noContent().build();
	}
	
	@PostMapping("/{id}/adjust")
	public ResponseEntity<Item> adjustStock(@PathVariable Long id,@RequestBody Map<String,Integer> body)
	{
		int adjustment=body.get("adjustment");
		return ResponseEntity.ok(itemService.adjustStock(id, adjustment));
	}
}
