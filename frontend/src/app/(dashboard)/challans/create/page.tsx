"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Trash,
  Search,
  Building,
  User,
  Truck,
  FileCheck2,
  Calendar,
  Save,
  Package,
} from "lucide-react";
import { challanAPI, customerAPI, productAPI } from "@/utils/api";
import { toast } from "@/utils/toast";

export default function CreateChallanPage() {
  const router = useRouter();

  // Customer states
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

  // Products for search
  const [products, setProducts] = useState<any[]>([]);

  // Form states
  const [challanDate, setChallanDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [deliveryDate, setDeliveryDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [transportName, setTransportName] = useState("");
  const [lrNumber, setLrNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Items
  const [items, setItems] = useState<any[]>([
    {
      productName: "",
      productId: "",
      hsnCode: "",
      quantity: 1,
      carton: 0,
      weight: 0,
      unitPrice: 0,
      total: 0,
    },
  ]);

  useEffect(() => {
    // Load customers
    customerAPI
      .getCustomers({ limit: 100 })
      .then((res: any) => {
        setCustomers(res.customers || []);
      })
      .catch((err) => console.error("Error loading customers", err));

    // Load products
    productAPI
      .getProducts({ limit: 100 })
      .then((res: any) => {
        setProducts(res.products || []);
      })
      .catch((err) => console.error("Error loading products", err));
  }, []);

  const handleCustomerChange = (id: string) => {
    setSelectedCustomerId(id);
    const cust = customers.find((c) => c.id === id);
    setSelectedCustomer(cust || null);
    if (cust) {
      setDeliveryAddress(
        cust.address || `${cust.city || ""} ${cust.state || ""}`.trim()
      );
    }
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    const updated = [...items];
    updated[index][field] = value;

    if (field === "productId" && value) {
      const prod = products.find((p) => p.id === value);
      if (prod) {
        updated[index].productName = prod.name;
        updated[index].hsnCode = prod.hsnCode || "";
        if (prod.weight) {
          updated[index].weight =
            typeof prod.weight === "object"
              ? Number(prod.weight.value) || 0
              : Number(prod.weight) || 0;
        }
        if (!updated[index].unitPrice) {
          updated[index].unitPrice = prod.price || 0;
        }
      }
    }

    const qty = Number(updated[index].quantity) || 0;
    const price = parseFloat(updated[index].unitPrice) || 0;
    updated[index].total = qty * price;

    setItems(updated);
  };

  const addItemRow = () => {
    setItems([
      ...items,
      {
        productName: "",
        productId: "",
        hsnCode: "",
        quantity: 1,
        carton: 0,
        weight: 0,
        unitPrice: 0,
        total: 0,
      },
    ]);
  };

  const removeItemRow = (index: number) => {
    if (items.length === 1) return;
    setItems(items.filter((_, idx) => idx !== index));
  };

  const totalAmount = items.reduce((sum, item) => sum + (item.total || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCustomerId) {
      toast.error("Please select a customer");
      return;
    }

    const validItems = items.filter(
      (item) => item.productName.trim() || item.productId
    );
    if (validItems.length === 0) {
      toast.error("Please add at least one item");
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        customerId: selectedCustomerId,
        challanDate,
        deliveryDate,
        deliveryAddress,
        vehicleNumber,
        transportName,
        lrNumber,
        notes,
        items: validItems,
      };

      const res = await challanAPI.createChallan(payload);
      toast.success(`Delivery Challan ${res.ch_id} created successfully!`);
      router.push(`/challans/${res.id}`);
    } catch (error: any) {
      toast.error(error?.message || "Failed to create challan");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 w-full pb-12">
      {/* Top Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/challans"
          className="p-2.5 rounded-xl bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white transition"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileCheck2 className="text-blue-500" size={26} />
            Create Delivery Challan
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer & Basic Information */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 bg-gray-900/60 backdrop-blur-xl space-y-5">
          <h2 className="text-base font-semibold text-white flex items-center gap-2 border-b border-gray-800 pb-3">
            <User className="text-blue-400" size={18} />
            Customer & Delivery Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Customer Dropdown */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Select Customer <span className="text-red-400">*</span>
              </label>
              <select
                value={selectedCustomerId}
                onChange={(e) => handleCustomerChange(e.target.value)}
                required
                className="w-full h-11 px-3.5 bg-gray-800/90 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
              >
                <option value="">-- Choose Customer --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.companyName ? `(${c.companyName})` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Challan Date */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Challan Date <span className="text-red-400">*</span>
              </label>
              <input
                type="date"
                value={challanDate}
                onChange={(e) => setChallanDate(e.target.value)}
                required
                className="w-full h-11 px-3.5 bg-gray-800/90 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Delivery Date */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Dispatch / Delivery Date
              </label>
              <input
                type="date"
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full h-11 px-3.5 bg-gray-800/90 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Transport Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-1">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-1.5">
                <Truck size={16} /> Vehicle No
              </label>
              <input
                type="text"
                placeholder="e.g. GJ-05-XX-1234"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                className="w-full h-11 px-3.5 bg-gray-800/90 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Transport / Carrier Name
              </label>
              <input
                type="text"
                placeholder="e.g. Shree Ram Transport"
                value={transportName}
                onChange={(e) => setTransportName(e.target.value)}
                className="w-full h-11 px-3.5 bg-gray-800/90 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                LR / Bilty No
              </label>
              <input
                type="text"
                placeholder="e.g. LR-98765"
                value={lrNumber}
                onChange={(e) => setLrNumber(e.target.value)}
                className="w-full h-11 px-3.5 bg-gray-800/90 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Delivery Address */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Delivery Address
            </label>
            <input
              type="text"
              placeholder="Full delivery location address"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="w-full h-11 px-3.5 bg-gray-800/90 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Goods / Items Table */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 bg-gray-900/60 backdrop-blur-xl space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800 pb-3">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Package className="text-emerald-400" size={18} />
              Goods / Fabric Items
            </h2>
            <button
              type="button"
              onClick={addItemRow}
              className="px-4 py-2 rounded-xl bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30 text-sm font-medium flex items-center gap-1.5 transition"
            >
              <Plus size={16} /> Add Row
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-300">
              <thead className="text-xs text-gray-400 uppercase bg-gray-800/60 border-b border-gray-800">
                <tr>
                  <th className="py-3 px-3 w-12 text-center">SR</th>
                  <th className="py-3 px-4">Item Name / Stock</th>
                  <th className="py-3 px-3 w-28 text-center">HSN Code</th>
                  <th className="py-3 px-3 w-24 text-center">Qty</th>
                  <th className="py-3 px-3 w-28 text-center">Weight</th>
                  <th className="py-3 px-3 w-20 text-center">Unit</th>
                  <th className="py-3 px-3 w-24 text-center">Cartoon</th>
                  <th className="py-3 px-3 w-28 text-center">Rate (₹)</th>
                  <th className="py-3 px-4 w-32 text-right">Total (₹)</th>
                  <th className="py-3 px-3 w-12 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {items.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-800/20">
                    <td className="py-3 px-3 text-center text-gray-400 font-semibold">
                      {idx + 1}
                    </td>

                    <td className="py-3 px-4 min-w-[220px]">
                      <div className="flex gap-2">
                        <select
                          value={item.productId}
                          onChange={(e) =>
                            handleItemChange(idx, "productId", e.target.value)
                          }
                          className="w-1/2 h-10 px-3 bg-gray-800/90 border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        >
                          <option value="">-- Choose Stock --</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          placeholder="Item name / Fabric description"
                          value={item.productName}
                          onChange={(e) =>
                            handleItemChange(idx, "productName", e.target.value)
                          }
                          required
                          className="w-1/2 h-10 px-3 bg-gray-800/90 border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <input
                        type="text"
                        placeholder="HSN"
                        value={item.hsnCode || ""}
                        onChange={(e) =>
                          handleItemChange(idx, "hsnCode", e.target.value)
                        }
                        className="w-full h-10 px-2 text-center bg-gray-800/90 border border-gray-700 rounded-lg text-sm text-white font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </td>

                    <td className="py-3 px-3">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          handleItemChange(idx, "quantity", e.target.value)
                        }
                        required
                        className="w-full h-10 px-2 text-right bg-gray-800/90 border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </td>

                    <td className="py-3 px-3">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.weight}
                        onChange={(e) =>
                          handleItemChange(idx, "weight", e.target.value)
                        }
                        placeholder="0.00"
                        className="w-full h-10 px-2 text-right bg-gray-800/90 border border-gray-700 rounded-lg text-sm text-white font-mono focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </td>

                    <td className="py-3 px-3 text-center">
                      <select
                        value={item.unit || "KG"}
                        onChange={(e) =>
                          handleItemChange(idx, "unit", e.target.value)
                        }
                        className="w-full h-10 px-1 text-center bg-gray-800/90 border border-gray-700 rounded-lg text-xs font-semibold uppercase text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        <option value="KG">KG</option>
                        <option value="MTR">MTR</option>
                        <option value="PCS">PCS</option>
                        <option value="ROLL">ROLL</option>
                        <option value="YARD">YARD</option>
                        <option value="UNIT">UNIT</option>
                      </select>
                    </td>

                    <td className="py-3 px-3">
                      <input
                        type="number"
                        min="0"
                        value={item.carton}
                        onChange={(e) =>
                          handleItemChange(idx, "carton", e.target.value)
                        }
                        placeholder="0"
                        className="w-full h-10 px-2 text-right bg-gray-800/90 border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </td>

                    <td className="py-3 px-3">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) =>
                          handleItemChange(idx, "unitPrice", e.target.value)
                        }
                        className="w-full h-10 px-2 text-right bg-gray-800/90 border border-gray-700 rounded-lg text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </td>

                    <td className="py-3 px-4 font-semibold text-white text-right">
                      ₹{Number(item.total || 0).toLocaleString("en-IN")}
                    </td>

                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeItemRow(idx)}
                        disabled={items.length === 1}
                        className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-gray-800 rounded-lg disabled:opacity-20 transition"
                        title="Delete Row"
                      >
                        <Trash size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total summary */}
          <div className="flex justify-end items-center pt-4 border-t border-gray-800">
            <div className="text-right">
              <span className="text-sm text-gray-400 mr-3">Total Amount:</span>
              <span className="text-2xl font-bold text-emerald-400 font-mono">
                ₹{Number(totalAmount || 0).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>

        {/* Remarks / Notes */}
        <div className="glass-card p-6 rounded-2xl border border-gray-800 bg-gray-900/60 backdrop-blur-xl">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Remarks / Delivery Notes
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any special remarks or delivery instructions..."
            className="w-full px-3.5 py-2.5 bg-gray-800/90 border border-gray-700 rounded-xl text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
          ></textarea>
        </div>

        {/* Submit Buttons */}
        <div className="flex justify-end gap-4">
          <Link
            href="/challans"
            className="px-5 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-white font-medium text-sm transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-blue-500/25 transition disabled:opacity-50"
          >
            <Save size={18} />
            {submitting ? "Saving Challan..." : "Save Delivery Challan"}
          </button>
        </div>
      </form>
    </div>
  );
}
