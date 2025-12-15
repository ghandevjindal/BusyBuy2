import React, { useState, useEffect } from "react";
import Loader from "../../components/UI/Loader/Loader";
import styles from "./OrdersPage.module.css";
import OrderTable from "../../components/OrderTable/OrderTable";
import { useSelector } from "react-redux";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../config/firebase";

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user?.uid) return;

      setLoading(true);

      const ordersRef = collection(db, "orders", user.uid, "items");
      const snapshot = await getDocs(ordersRef);

      // each doc has: { products: [...] }
      const data = snapshot.docs.map((doc) => doc.data().products || []);

      setOrders(data);
      setLoading(false);
    };

    fetchOrders();
  }, [user]);

  if (loading) {
    return <Loader />;
  }

  if (!loading && !orders.length)
    return <h1 style={{ textAlign: "center" }}>No Orders Found!</h1>;

  return (
    <div className={styles.ordersContainer}>
      <h1>Your Orders</h1>

      {orders.map((order, idx) => (
        <OrderTable order={order} key={idx} />
      ))}
    </div>
  );
};

export default OrdersPage;
