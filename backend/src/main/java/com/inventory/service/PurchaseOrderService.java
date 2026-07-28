package com.inventory.service;

import com.inventory.entity.PurchaseOrder;
import com.inventory.entity.PurchaseOrderItem;
import com.inventory.entity.Supplier;
import com.inventory.repository.PurchaseOrderRepository;
import com.inventory.repository.SupplierRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class PurchaseOrderService 
{
	private final ItemService itemService;
	public final PurchaseOrderRepository orderRepository;
	private SupplierRepository supplierRepository;

	public PurchaseOrderService(PurchaseOrderRepository orderRepository,SupplierRepository supplierRepository, ItemService itemService) 
	{
		this.orderRepository = orderRepository;
		this.itemService = itemService;
		this.supplierRepository = supplierRepository; 
	}
	@Transactional
	public List<PurchaseOrder> getAllOrders()
	{
		return orderRepository.findAll();
	}
	@Transactional
	public PurchaseOrder getOrderById(Long id)
	{
		return orderRepository.findById(id).orElseThrow(()->new RuntimeException("Order not found: "+id));
	}
	@Transactional
    public PurchaseOrder createOrder(PurchaseOrder order) {
        if (order.getSupplier() != null) {
            Long supplierId = order.getSupplier().getId();
            if (supplierId != null && supplierId > 0) {
                Supplier supplier = supplierRepository.findById(supplierId)
                    .orElseThrow(() -> new RuntimeException("Supplier not found"));
                order.setSupplier(supplier);
            }
        }
        order.setStatus(PurchaseOrder.Status.PENDING);
        PurchaseOrder saved = orderRepository.save(order);
        return orderRepository.findById(saved.getId())
            .orElseThrow(() -> new RuntimeException("Order not found after save"));
    }
	@Transactional
	public PurchaseOrder updateStatus(Long id,PurchaseOrder.Status status)
	{
		PurchaseOrder order=getOrderById(id);
		order.setStatus(status);
		return orderRepository.save(order);
	}
	@Transactional
	public PurchaseOrder markDelivered(Long id)
	{
		PurchaseOrder order=getOrderById(id);
		if(order.getStatus()==PurchaseOrder.Status.DELIVERED)
		{
			throw new RuntimeException("Order already marked as delivered");
		}
		 if (order.getItems() != null) 
		 {
			for(PurchaseOrderItem orderItem:order.getItems())
			{
				itemService.adjustStock(orderItem.getItem().getId(), orderItem.getQuantity());
			}
		 }
		order.setStatus(PurchaseOrder.Status.DELIVERED);
		return orderRepository.save(order);
	}
	@Transactional
	public List<PurchaseOrder>getOrderByStatus(PurchaseOrder.Status status)
	{
		return orderRepository.findByStatus(status);
	}
	@Transactional
	public void deleteOrder(Long id) 
	{
	    orderRepository.deleteById(id);
	}
}

