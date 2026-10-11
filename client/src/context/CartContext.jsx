import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = sessionStorage.getItem('classio_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [fulfillmentType, setFulfillmentType] = useState('Takeaway'); // 'Takeaway' | 'Delivery'
  const [selectedZone, setSelectedZone] = useState(null); // { id, name, fee }

  useEffect(() => {
    try {
      sessionStorage.setItem('classio_cart', JSON.stringify(items));
    } catch (e) {
      console.warn('Failed to persist cart:', e);
    }
  }, [items]);

  const addItem = (item, quantity = 1, notes = '') => {
    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.itemId === item.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        if (notes) updated[existingIndex].notes = notes;
        return updated;
      }
      return [
        ...prev,
        {
          itemId: item.id,
          name: item.name,
          basePrice: item.basePrice,
          quantity,
          notes,
          imageUrl: item.imageUrl,
        },
      ];
    });
  };

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      removeItem(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.itemId === itemId ? { ...i, quantity: newQuantity } : i))
    );
  };

  const removeItem = (itemId) => {
    setItems((prev) => prev.filter((i) => i.itemId !== itemId));
  };

  const clearCart = () => {
    setItems([]);
    sessionStorage.removeItem('classio_cart');
  };

  const subtotal = items.reduce((sum, item) => sum + item.basePrice * item.quantity, 0);
  const deliveryFee = fulfillmentType === 'Delivery' && selectedZone ? selectedZone.fee : 0;
  const totalAmount = subtotal + deliveryFee;
  const totalItemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        fulfillmentType,
        setFulfillmentType,
        selectedZone,
        setSelectedZone,
        subtotal,
        deliveryFee,
        totalAmount,
        totalItemsCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
