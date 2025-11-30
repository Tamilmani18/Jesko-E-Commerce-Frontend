// src/routes/admin/ProductManager.jsx
import React, { useEffect, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { adminRequest } from "../../lib/api";
import { useToast } from "../../context/ToastContext";
import SchemaEditor from "../../components/SchemaEditor";

export default function ProductManager() {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let mounted = true;
    setLoading(true);

    adminRequest(() => getAccessTokenSilently(), {
      method: "get",
      url: "/admin/products",
    })
      .then((res) => {
        if (!mounted) return;
        setProducts(res.data);
      })
      .catch((err) => {
        console.error(
          "admin products fetch error",
          err?.response?.data || err.message
        );
        toast.error("Could not load admin products (check permissions)");
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [getAccessTokenSilently, isAuthenticated, toast]);

  function startCreate() {
    setEditing({
      title: "",
      slug: "",
      price: 0,
      category: "",
      isCustomizable: false,
      customizationSchema: {},
      images: [],
    });
  }

  function startEdit(p) {
    setEditing({ ...p, images: p.images || [] });
  }

  async function save() {
    try {
      if (!editing) return;
      const tokenFunc = () => getAccessTokenSilently();

      if (editing._id) {
        // update existing product
        await adminRequest(tokenFunc, {
          method: "put",
          url: `/admin/products/${editing._id}`,
          data: editing,
        });
        toast.success("Product updated");
      } else {
        // create new product
        const res = await adminRequest(tokenFunc, {
          method: "post",
          url: "/admin/products",
          data: editing,
        });
        toast.success("Product created");
        setProducts((prev) => [res.data, ...prev]);
      }

      // refresh products
      const listRes = await adminRequest(tokenFunc, {
        method: "get",
        url: "/admin/products",
      });
      setProducts(listRes.data);
      setEditing(null);
    } catch (err) {
      console.error("save product error", err?.response?.data || err.message);
      toast.error("Save failed");
    }
  }

  async function handleDeleteImage(imgUrl) {
    if (!editing) return;
    if (!confirm("Delete this image? This will remove it from Cloudinary."))
      return;

    try {
      const tokenFunc = () => getAccessTokenSilently();
      // call DELETE endpoint with JSON body { url: imgUrl }
      await adminRequest(tokenFunc, {
        method: "delete",
        url: "/upload/image",
        data: { url: imgUrl },
      });
      // remove the image URL from editing.images
      setEditing((prev) => ({
        ...prev,
        images: (prev.images || []).filter((u) => u !== imgUrl),
      }));
      toast.success("Image deleted");
    } catch (err) {
      console.error("delete image error", err?.response?.data || err.message);
      toast.error("Could not delete image");
    }
  }

  if (!isAuthenticated)
    return (
      <div className="bg-yellow-50 p-4 rounded">
        Sign in with Admin account to access this page.
      </div>
    );

  if (loading) return <div>Loading admin products...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-lg font-medium">Products ({products.length})</div>
        <button
          onClick={startCreate}
          className="px-3 py-2 rounded bg-indigo-600 text-white"
        >
          Create product
        </button>
      </div>

      {/* PRODUCT LIST */}
      <div className="grid gap-3">
        {products.map((p) => (
          <div
            key={p._id || p.id}
            className="bg-white p-3 rounded flex items-center justify-between"
          >
            <div>
              <div className="font-semibold">{p.title}</div>
              <div className="text-xs text-gray-500">
                ₹{p.price} · {p.category} ·{" "}
                {p.isCustomizable ? "Customizable" : "Standard"}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => startEdit(p)}
                className="px-2 py-1 border rounded text-sm"
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* EDITOR PANEL */}
      {editing && (
        <div className="bg-white p-4 rounded shadow">
          <h4 className="font-medium mb-2">
            {editing._id ? "Edit Product" : "Create Product"}
          </h4>

          <div className="grid gap-2">
            {/* TITLE */}
            <input
              placeholder="Title"
              value={editing.title}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
              className="p-2 border rounded"
            />

            {/* SLUG */}
            <input
              placeholder="Slug"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              className="p-2 border rounded"
            />

            {/* PRICE */}
            <input
              type="number"
              placeholder="Price"
              value={editing.price}
              onChange={(e) =>
                setEditing({ ...editing, price: Number(e.target.value) })
              }
              className="p-2 border rounded"
            />

            {/* CATEGORY */}
            <input
              placeholder="Category"
              value={editing.category}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value })
              }
              className="p-2 border rounded"
            />

            {/* IMG UPLOAD */}
            <div className="mt-2">
              <label className="text-sm font-medium text-gray-700">
                Images
              </label>

              <input
                type="file"
                accept="image/*"
                className="block mt-1"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  try {
                    const form = new FormData();
                    form.append("image", file);

                    const tokenFunc = () => getAccessTokenSilently();
                    const res = await adminRequest(tokenFunc, {
                      method: "post",
                      url: "/upload/image",
                      data: form,
                      headers: { "Content-Type": "multipart/form-data" },
                    });

                    setEditing((prev) => ({
                      ...prev,
                      images: [...(prev.images || []), res.data.url],
                    }));

                    toast.success("Image uploaded");
                  } catch (err) {
                    console.error("Upload error:", err);
                    toast.error("Image upload failed");
                  }
                }}
              />

              {/* SHOW EXISTING IMAGES WITH DELETE */}
              <div className="flex gap-2 mt-2 flex-wrap">
                {(editing.images || []).map((img, i) => (
                  <div key={i} className="relative group">
                    <img
                      src={img}
                      alt=""
                      className="w-20 h-20 rounded object-cover border"
                    />
                    <button
                      onClick={() => handleDeleteImage(img)}
                      className="absolute -top-1 -right-1 bg-white border rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100"
                      title="Delete image"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* CUSTOMIZABLE CHECK */}
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.isCustomizable}
                onChange={(e) =>
                  setEditing({ ...editing, isCustomizable: e.target.checked })
                }
              />
              Customizable
            </label>

            {/* SCHEMA EDITOR */}
            {editing.isCustomizable && (
              <div>
                <div className="text-sm font-medium mb-2">
                  Customization Schema
                </div>
                <SchemaEditor
                  schema={editing.customizationSchema || {}}
                  onChange={(s) =>
                    setEditing({ ...editing, customizationSchema: s })
                  }
                />
              </div>
            )}

            {/* BUTTONS */}
            <div className="flex gap-2 mt-3">
              <button
                onClick={save}
                className="px-3 py-2 rounded bg-indigo-600 text-white"
              >
                Save
              </button>
              <button
                onClick={() => setEditing(null)}
                className="px-3 py-2 rounded border"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
