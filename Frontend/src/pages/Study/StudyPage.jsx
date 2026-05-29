import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Spinner, Plus, Books, Trash, WarningCircle } from "phosphor-react";
import { flashcardService } from "../../services/flashcard.service";
import "./StudyPage.css";

export function StudyPage() {
  const navigate = useNavigate();
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState({
    show: false,
    id: null,
    name: "",
  });

  const userId = localStorage.getItem("user_id");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await flashcardService.getDecks();
      const decksData = res.data || res || [];
      setDecks(decksData.map((d) => ({ ...d, card_count: null })));
      setLoading(false);
      const enrichedDecks = await Promise.all(
        decksData.map(async (deck) => {
          try {
            const deckId = deck.deck_id || deck.id;
            const resCard = await flashcardService.getFlashcardsByDeck(deckId);

            return { ...deck, card_count: resCard.data?.length || 0 };
          } catch (error) {
            return { ...deck, card_count: 0 };
          }
        }),
      );
      setDecks(enrichedDecks);
    } catch (err) {
      console.error("Error loading decks:", err);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!userId) return navigate("/login");
    loadData();
  }, [userId, navigate, loadData]);

  const handleCreate = async () => {
    if (!name.trim()) return;
    try {
      const res = await flashcardService.createDeck(name, description);
      if (res.data?.deck_id || res.deck_id) {
        setOpenModal(false);
        setName("");
        setDescription("");
        loadData();
      }
    } catch (e) {
      console.error("Create failed", e);
    }
  };

  const handleDeleteClick = (e, deck) => {
    e.stopPropagation();
    setDeleteConfirm({
      show: true,
      id: deck.deck_id || deck.id,
      name: deck.name,
    });
  };

  const handleExecuteDelete = async () => {
    try {
      await flashcardService.deleteDeck(deleteConfirm.id);
      setDecks((prev) =>
        prev.filter((d) => (d.deck_id || d.id) !== deleteConfirm.id),
      );
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setDeleteConfirm({ show: false, id: null, name: "" });
    }
  };

  if (loading)
    return (
      <div className="study-page-container loading-wrapper">
        <Spinner
          size={40}
          weight="bold"
          className="spinner-pro"
          color="#a855f7"
        />
      </div>
    );

  return (
    <div className="study-page-container">
      {openModal && (
        <div className="modal-overlay" onClick={() => setOpenModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ color: "white" }}>New Deck</h2>
            <div className="modal-input-group">
              <label style={{ color: "white" }}>Deck Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder=" Vocabulary"
                autoFocus
              />
            </div>
            <div className="modal-input-group">
              <label style={{ color: "white" }}>Description</label>
              <input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mô tả deck"
              />
            </div>
            <div className="modal-actions">
              <button
                className="btn-cancel"
                onClick={() => setOpenModal(false)}
              >
                Cancel
              </button>
              <button className="btn-confirm" onClick={handleCreate}>
                Create Deck
              </button>
            </div>
          </div>
        </div>
      )}
      {deleteConfirm.show && (
        <div
          className="modal-overlay"
          onClick={() => setDeleteConfirm({ show: false, id: null, name: "" })}
        >
          <div
            className="modal-content delete-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <WarningCircle size={48} color="#ef4444" weight="fill" />
            <h3>Delete Deck?</h3>
            <p>
              Are you sure you want to delete <b>{deleteConfirm.name}</b>? This
              action cannot be undone.
            </p>
            <div className="modal-actions-center"> 
              <button
                className="btn-cancel"
                onClick={() =>
                  setDeleteConfirm({ show: false, id: null, name: "" })
                }
              >
                Cancel
              </button>
              <button
                className="btn-confirm btn-danger"
                onClick={handleExecuteDelete}
              >
                Delete Now
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="study-header-pro">
        <div>
          <h1>
            <Books weight="fill" /> Study Topics
          </h1>
          <p>Ready to level up? Pick a deck and start mastering today.</p>
        </div>
        <button className="btn-create-pro" onClick={() => setOpenModal(true)}>
          <Plus weight="bold" /> Create New Deck
        </button>
      </header>

      <div className="topic-grid-pro">
        {decks.map((d) => (
          <div
            key={d.deck_id || d.id}
            className="topic-card-pro"
            onClick={() => navigate(`/flashcards/${d.deck_id || d.id}`)}
          >
            <h3>{d.name}</h3>
            <p style={{ color: "white" }}>
              {d.description || "No description provided."}
            </p>
            <div className="card-footer">
              <span style={{ fontSize: "20px" }}>
                {d.card_count === null ? "..." : `${d.card_count} cards`}
              </span>
              <div
                className="trash-icon"
                onClick={(e) => handleDeleteClick(e, d)}
              >
                <Trash size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
