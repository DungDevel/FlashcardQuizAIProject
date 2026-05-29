import React, { useState, useEffect } from "react";
import { 
  Stack, Globe, Lock, Trash, 
  Eye, MagnifyingGlass, Funnel, Folder 
} from "phosphor-react";
import adminService from "../../services/admin.service";
import "./ContentManagement.css";

export default function ContentManagement() {
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all, public, private, empty

  const fetchDecks = async () => {
    setLoading(true);
    try {
      const res = await adminService.getDecks();
      setDecks(res.data.data || []);
    } catch (err) {
      console.error("Lỗi tải danh sách Decks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDecks(); }, []);

  const filteredDecks = decks.filter(d => {
    if (filter === "public") return d.type === "public";
    if (filter === "private") return d.type === "private";
    if (filter === "empty") return d.card_count === 0;
    return true;
  });

  return (
    <main className="admin-view-container">
      <div className="admin-container animate-in">
        <header className="admin-header-row">
          <div className="title-area">
            <h1><Folder weight="fill" color="var(--accent)" /> Content Decks</h1>
            <p className="text-dim">Quản lý kho tri thức và kiểm soát chất lượng nội dung</p>
          </div>
          
          <div className="filter-group">
            <div className="custom-select">
              <Funnel size={18} />
              <select onChange={(e) => setFilter(e.target.value)}>
                <option value="all">Tất cả bộ thẻ</option>
                <option value="public">Công khai (Public)</option>
                <option value="private">Cá nhân (Private)</option>
                <option value="empty">Bộ thẻ trống (0 cards)</option>
              </select>
            </div>
          </div>
        </header>

        <div className="decks-grid">
          {filteredDecks.map(deck => (
            <div key={deck.id} className={`deck-admin-card ${deck.card_count === 0 ? 'is-empty' : ''}`}>
              <div className="deck-card-top">
                {deck.type === 'public' ? 
                  <Globe size={20} color="#10b981" weight="duotone" /> : 
                  <Lock size={20} color="#64748b" weight="duotone" />
                }
                <span className={`status-pill ${deck.type}`}>{deck.type}</span>
              </div>

              <div className="deck-card-body">
                <h3>{deck.name || "Untitled Deck"}</h3>
                <p className="deck-owner">Bởi: <b>{deck.owner || "System"}</b></p>
                <div className="card-count-badge">
                   <Stack size={16} /> {deck.card_count} Flashcards
                </div>
              </div>

              <div className="deck-card-footer">
                <button className="btn-view"><Eye size={18} /> Chi tiết</button>
                <button className="btn-delete"><Trash size={18} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}