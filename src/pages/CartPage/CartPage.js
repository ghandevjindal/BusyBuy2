import React, { useEffect } from "react";
import Loader from "../../components/UI/Loader/Loader";
import ProductList from "../../components/Product/ProductList/ProductList";
import styles from "./CartPage.module.css";
import { useDispatch, useSelector } from "react-redux";
import { fetchCart, purchaseCart } from "../../redux/reducers/cartReducer";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { items: cartProducts, loading, purchasing } = useSelector(
    (state) => state.cart
  );

  // Fetch all cart products for the user
  useEffect(() => {
    if (user?.uid) {
      dispatch(fetchCart(user.uid));
    }
  }, [user, dispatch]);

  const totalPrice = cartProducts?.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0
  );

  const purchaseProductsHandler = async () => {
    if (!user?.uid) {
      navigate("/signin");
      return;
    }

    const res = await dispatch(purchaseCart(user.uid));

    if (res.meta.requestStatus === "fulfilled") {
      toast.success("Order placed successfully");
      navigate("/myorders");
    } else {
      toast.error("Something went wrong while placing order");
    }
  };

  if (loading) return <Loader />;

  return (
    <div className={styles.cartPageContainer}>
      {!!cartProducts?.length && (
        <aside className={styles.totalPrice}>
          <p>TotalPrice:- ₹{totalPrice}/-</p>
          <button
            className={styles.purchaseBtn}
            onClick={purchaseProductsHandler}
            disabled={purchasing}
          >
            {purchasing ? "Purchasing" : "Purchase"}
          </button>
        </aside>
      )}
      {!!cartProducts?.length ? (
        <ProductList products={cartProducts} onCart={true} />
      ) : (
        <h1>Cart is Empty!</h1>
      )}
    </div>
  );
};

export default CartPage;