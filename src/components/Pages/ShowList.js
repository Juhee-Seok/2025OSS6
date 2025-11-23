import React, { useEffect, useState } from "react";

const API_BASE_URL = "https://6919a9df9ccba073ee9392b1.mockapi.io/api";
const RESOURCE = "items";
const API = `${API_BASE_URL}/${RESOURCE}`;

async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`${res.status} ${res.statusText} - ${msg}`);
  }
  return res.json();
}

function ShowList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [form, setForm] = useState({
    title: "",
    category: "Electronics",
    price: "",
    stock: "",
  });

  useEffect(() => {
    loadItems();
  }, []);

  async function loadItems() {
    setLoading(true);
    setErrorMsg("");
    try {
      const list = await fetchJSON(API);
      setItems(Array.isArray(list) ? list : []);
    } catch (e) {
      console.error(e);
      setErrorMsg(`데이터를 불러오는 중 오류가 발생했습니다.: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }

  function openCreateModal() {
    setEditingItem(null);
    setForm({
      title: "",
      category: "Electronics",
      price: "",
      stock: "",
    });
    setIsModalOpen(true);
  }

  function openEditModal(item) {
    setEditingItem(item);
    setForm({
      title: item.title ?? "",
      category: item.category ?? "Electronics",
      price: item.price ?? "",
      stock: item.stock ?? "",
    });
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const body = {
      title: form.title.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      updatedAt: new Date().toISOString(),
    };

    if (!body.title) {
      alert("Title을 입력해주세요.");
      return;
    }

    try {
      if (editingItem) {
        await fetchJSON(`${API}/${editingItem.id}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });
      } else {
        await fetchJSON(API, {
          method: "POST",
          body: JSON.stringify(body),
        });
      }

      closeModal();
      await loadItems();
    } catch (e2) {
      alert("저장 실패: " + e2.message);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`정말 삭제하시겠습니까? (ID: ${item.id})`)) return;

    try {
      await fetchJSON(`${API}/${item.id}`, { method: "DELETE" });
      await loadItems();
    } catch (e) {
      alert("삭제 실패: " + e.message);
    }
  }

  return (
    <div className="container my-4">
      <header className="mb-4">
        <h1>AJAX CRUD (React + REST API + Modal)</h1>
        <p className="text-muted">
          mockapi.io에 있는 <code>items</code> 리소스를 사용하여
          React에서 CRUD를 구현한 페이지
        </p>
      </header>

      <main>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h5 mb-0">상품 목록</h2>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={openCreateModal}
          >
            새 상품 추가
          </button>
        </div>

        {/* 상태 표시 */}
        {loading && (
          <div className="alert alert-info py-2">데이터를 불러오는 중입니다...</div>
        )}
        {errorMsg && (
          <div className="alert alert-danger py-2">{errorMsg}</div>
        )}

        {/* 테이블 */}
        <div className="table-responsive">
          <table className="table table-striped table-bordered align-middle">
            <thead className="table-light">
              <tr>
                <th style={{ width: "60px" }}>ID</th>
                <th style={{ width: "220px" }}>Title</th>
                <th style={{ width: "120px" }}>Category</th>
                <th style={{ width: "100px" }}>Price</th>
                <th style={{ width: "80px" }}>Stock</th>
                <th style={{ width: "200px" }}>Updated</th>
                <th style={{ width: "120px" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && !loading ? (
                <tr>
                  <td colSpan={7} className="text-center">
                    등록된 데이터가 없습니다.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const updatedAt = item.updatedAt
                    ? new Date(item.updatedAt).toLocaleString()
                    : "-";
                  return (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.title}</td>
                      <td>{item.category}</td>
                      <td>{item.price}</td>
                      <td>{item.stock}</td>
                      <td>{updatedAt}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary me-1"
                          onClick={() => openEditModal(item)}
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleDelete(item)}
                        >
                          삭제
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>

      {/* 모달 (Bootstrap 스타일만 사용, 동작은 React state로 제어) */}
      {isModalOpen && (
        <>
          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-dialog">
              <form className="modal-content" onSubmit={handleSubmit}>
                <div className="modal-header">
                  <h5 className="modal-title">
                    {editingItem
                      ? `상품 수정 (ID: ${editingItem.id})`
                      : "상품 추가"}
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={closeModal}
                    aria-label="Close"
                  ></button>
                </div>

                <div className="modal-body">
                  <div className="mb-3">
                    <label htmlFor="item-title" className="form-label">
                      Title
                    </label>
                    <input
                      id="item-title"
                      name="title"
                      type="text"
                      className="form-control"
                      value={form.title}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="item-category" className="form-label">
                      Category
                    </label>
                    <select
                      id="item-category"
                      name="category"
                      className="form-select"
                      value={form.category}
                      onChange={handleChange}
                      required
                    >
                      <option value="Electronics">Electronics</option>
                      <option value="Stationery">Stationery</option>
                      <option value="Lifestyle">Lifestyle</option>
                    </select>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="item-price" className="form-label">
                      Price
                    </label>
                    <input
                      id="item-price"
                      name="price"
                      type="number"
                      min="0"
                      className="form-control"
                      value={form.price}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label htmlFor="item-stock" className="form-label">
                      Stock
                    </label>
                    <input
                      id="item-stock"
                      name="stock"
                      type="number"
                      min="0"
                      className="form-control"
                      value={form.stock}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <p className="text-muted mb-0">
                    저장 시 <code>updatedAt</code> 필드는 자동으로 현재 시각으로
                    설정됩니다.
                  </p>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={closeModal}
                  >
                    취소
                  </button>
                  <button type="submit" className="btn btn-primary">
                    저장
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* 모달 배경 */}
          <div className="modal-backdrop fade show"></div>
        </>
      )}
    </div>
  );
}

export default ShowList;
