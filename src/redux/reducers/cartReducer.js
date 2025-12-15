// Implement your code for cart reducer

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { doc, getDoc, setDoc, collection, addDoc } from "firebase/firestore";
import { db } from "../../config/firebase";
import {
  getUserCartProducts,
  getProductsUsingProductIds,
} from "../../utils/utils";

const initialState = {
  items: [],
  loading: false,
  purchasing: false,
  error: null,
};

// ----------------------
// Fetch cart
// ----------------------
export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (uid, { rejectWithValue }) => {
    try {
      const { data } = await getUserCartProducts(uid);
      if (!data) return [];
      const products = await getProductsUsingProductIds(data);
      return products || [];
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ----------------------
// Add to cart (increment)
// ----------------------
export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async ({ uid, productId }, { rejectWithValue }) => {
    try {
      const cartDocRef = doc(db, "usersCarts", uid);
      const snap = await getDoc(cartDocRef);
      const existing = snap.exists() ? snap.data() : {};

      const currentQty = existing[productId] || 0;
      const newCart = {
        ...existing,
        [productId]: currentQty + 1,
        date: new Date().toISOString(),
      };

      await setDoc(cartDocRef, newCart);
      const products = await getProductsUsingProductIds(newCart);
      return products || [];
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ----------------------
// Remove from cart (decrement or delete)
// ----------------------
export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async ({ uid, productId, mode = "decrement" }, { rejectWithValue }) => {
    try {
      const cartDocRef = doc(db, "usersCarts", uid);
      const snap = await getDoc(cartDocRef);
      const existing = snap.exists() ? snap.data() : {};

      const currentQty = existing[productId] || 0;

      if (!currentQty) {
        const products = await getProductsUsingProductIds(existing);
        return products || [];
      }

      if (mode === "delete") {
        // remove whole product from cart
        delete existing[productId];
      } else {
        // decrement quantity
        if (currentQty > 1) {
          existing[productId] = currentQty - 1;
        } else {
          // if 1 → remove completely
          delete existing[productId];
        }
      }

      await setDoc(cartDocRef, existing);
      const products = await getProductsUsingProductIds(existing);
      return products || [];
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ----------------------
// Purchase cart
// ----------------------
export const purchaseCart = createAsyncThunk(
  "cart/purchaseCart",
  async (uid, { getState, rejectWithValue }) => {
    try {
      const { items } = getState().cart; // current cart products (array)

      if (!items.length) return [];

      // Save order in Firestore under: orders/{uid}/items/{autoId}
      const ordersRef = collection(db, "orders", uid, "items");
      await addDoc(ordersRef, {
        products: items,
        createdAt: new Date().toISOString(),
      });

      // Clear cart in Firestore
      const cartDocRef = doc(db, "usersCarts", uid);
      await setDoc(cartDocRef, {});

      // Return empty cart
      return [];
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCartState(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    // fetchCart
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });

    // addToCart
    builder
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });

    // removeFromCart
    builder
      .addCase(removeFromCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });

    // purchaseCart
    builder
      .addCase(purchaseCart.pending, (state) => {
        state.purchasing = true;
        state.error = null;
      })
      .addCase(purchaseCart.fulfilled, (state, action) => {
        state.purchasing = false;
        state.items = action.payload; // []
      })
      .addCase(purchaseCart.rejected, (state, action) => {
        state.purchasing = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
