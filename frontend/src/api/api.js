import axios from "axios";
const client = axios.create({
    baseURL:'/api',
    headers:{ 'Content-Type': 'application/json' }
});
export const api={
    //Items
    getItems:()=>client.get('/items').then(r=>r.data),
    getItem:(id)=>client.get(`/items/${id}`).then(r => r.data),
    createItem:(data)=>client.post('/items',data).then(r=>r.data),
    updateItem:(id,data)=>client.put(`/items/${id}`,data).then(r=>r.data),
    deleteItem:(id)=>client.delete(`/items/${id}`),
    adjustStock:(id,adj)=>client.post(`/items/${id}/adjust`,{adjustment : adj}).then(r=>r.data),
    getLowStock:()=>client.get('/items/low-stock').then(r=>r.data),
    searchItems:(name)=>client.get(`/items/search?name=${name}`).then(r=>r.data),

     // Login
    login: (username, password) =>
    client.post('/auth/login', { username, password }).then(r => r.data),


    //Categories
    getCategories:()=>client.get('/categories').then(r=>r.data),
    createCategory:(data)=>client.post('/categories',data).then(r=>r.data),

    //Suppliers
    getSuppliers:()=>client.get('/suppliers').then(r=>r.data),
    createSupplier:(data)=>client.post('/suppliers',data).then(r=>r.data),
    updateSupplier:(id,data)=>client.put(`/suppliers/${id}`,data).then(r=>r.data),
    deleteSupplier:(id)=>client.delete(`/suppliers/${id}`),

    //Orders
    getOrders:()=>client.get('/orders').then(r=>r.data),
    createOrder:(data)=>client.post('/orders',data).then(r=>r.data),
    updateOrderStatus:(id,status)=>client.put(`/orders/${id}/status`,{status}).then(r=>r.data),
    markDelivered:(id)=>client.post(`/orders/${id}/receive`).then(r=>r.data)

    
};