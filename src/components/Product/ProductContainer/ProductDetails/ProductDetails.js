import React, { useState } from "react";
import styles from "./ProductDetails.module.css";
import { useNavigate } from "react-router-dom";
import MinusIcon from "../../../UI/Icons/MinusIcon";
import PlusIcon from "../../../UI/Icons/PlusIcon";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import {
  addToCart,
  removeFromCart,
} from "../../../../redux/reducers/cartReducer";

const ProductDetails = ({ title, price, productId, onCart, quantity }) => {
  const [productAddingToCart, setProductAddingToCart] = useState(false);
  const [productRemovingFromCart, setProductRemovingCart] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isAuthenticated, user } = useSelector((state) => state.auth);

  // -----------------------------
  // ADD PRODUCT TO CART
  // -----------------------------
  const addProductToCart = async () => {
    if (!isAuthenticated) {
      navigate("/signin");
      return;
    }

    setProductAddingToCart(true);

    await dispatch(addToCart({ uid: user.uid, productId }));

    setProductAddingToCart(false);

    toast.success("Product Added Successfully");
  };

  // -----------------------------
  // REMOVE PRODUCT COMPLETELY
  // -----------------------------
  const removeProduct = async () => {
    if (!isAuthenticated) return;

    setProductRemovingCart(true);

    await dispatch(
      removeFromCart({ uid: user.uid, productId, mode: "delete" })
    );

    setProductRemovingCart(false);

    toast.info("Removed from Cart");
  };

  // -----------------------------
  // INCREASE QUANTITY
  // -----------------------------
  const handleAdd = async () => {
    if (!isAuthenticated) {
      navigate("/signin");
      return;
    }
    await dispatch(addToCart({ uid: user.uid, productId }));
  };

  // -----------------------------
  // DECREASE QUANTITY
  // -----------------------------
  const handleRemove = async () => {
    if (!isAuthenticated) return;

    await dispatch(
      removeFromCart({ uid: user.uid, productId, mode: "decrement" })
    );
  };

  return (
    <div className={styles.productDetails}>
      <div className={styles.productName}>
        <p>{`${title.slice(0, 35)}...`}</p>
      </div>

      <div className={styles.productOptions}>
        <p>₹ {price}</p>

        {onCart && (
          <div className={styles.quantityContainer}>
            <MinusIcon handleRemove={handleRemove} />
            {quantity}
            <PlusIcon handleAdd={handleAdd} />
          </div>
        )}
      </div>

      {!onCart ? (
        <button
          className={styles.addBtn}
          title="Add to Cart"
          disabled={productAddingToCart}
          onClick={addProductToCart}
        >
          {productAddingToCart ? "Adding" : "Add To Cart"}
        </button>
      ) : (
        <button
          className={styles.removeBtn}
          title="Remove from Cart"
          onClick={removeProduct}
        >
          {productRemovingFromCart ? "Removing" : "Remove From Cart"}
        </button>
      )}
    </div>
  );
};

export default ProductDetails;
