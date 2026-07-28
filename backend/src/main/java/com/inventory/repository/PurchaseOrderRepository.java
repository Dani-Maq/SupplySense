package com.inventory.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.inventory.entity.PurchaseOrder;
import java.util.List;

public interface PurchaseOrderRepository  extends JpaRepository<PurchaseOrder,Long>
{
	List<PurchaseOrder> findBySupplier(Long supplierId);
	
	@Query("SELECT o FROM PurchaseOrder o JOIN FETCH o.supplier")
    List<PurchaseOrder> findAll();
	
	List<PurchaseOrder> findByStatus(PurchaseOrder.Status status);

}
