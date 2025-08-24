import { createSlice } from "@reduxjs/toolkit";
const invoicesSlice = createSlice({
  name: "invoices",
  initialState: [],
  reducers: {
    addInvoice: (state, action) => {
      state.push(action.payload);
    },
    updateInvoice: (state, action) => {
      const idx = state.findIndex((i) => i.id === action.payload.id);
      if (idx > -1) state[idx] = action.payload;
    },
    deleteInvoice: (state, action) => state.filter((i) => i.id !== action.payload),
    clearAll: () => [],
  },
});

export const { addInvoice, updateInvoice, deleteInvoice, clearAll } = invoicesSlice.actions;
export default invoicesSlice.reducer;