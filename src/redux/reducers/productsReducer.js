// Implement your code for product reducer

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../config/firebase";
import { addDataToCollection } from "../../utils/utils";

const initialState = {
  items: [],
  loading: false,
  error: null,
};

// thunk to fetch products from Firestore
export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (_, { rejectWithValue }) => {
    try {
      // seed data on first run (safe even if called again)
      await addDataToCollection();

      const productsRef = collection(db, "products");
      const snapshot = await getDocs(productsRef);
      const products = snapshot.docs.map((doc) => doc.data());

      return products;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export default productsSlice.reducer;
