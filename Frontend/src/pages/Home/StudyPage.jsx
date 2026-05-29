import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Spinner, Plus, Books, Trash, WaringCircle } from "phosphor-react";
import { flashcardService } from "../../services/flashcard.service";
import "../Study/StudyPage.css";

export function StudyPage() {
  const navigate = useNavigate();
  const [decks, setDecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [name, setName] = useState("");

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
      const deckDetails = await Promise.all(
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
      setDecks(deckDetails);
    } catch (error) {
      return console.error("Error loading decks:", error);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    if (!userId) return navigate("/login");
    loadData();
  }, [userId, loadData, navigate]);

  const handleCreate = async () => {
    if (!name.trim()) return;
    try {
      const res = await flashcardService.createDeck(name, "");
      if (res.data?.deck_id || res.deck_id);
      setOpenModal(false);
      setName("");
      loadData();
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
      setDecks((prev) => prev.filter((d) => d.deck_id !== deleteConfirm.id));
    } catch (error) {
      console.error("Delete failed ", error);
    } finally {
      setDeleteConfirm({ show: false, id: null, name: "" });
    }
  };
  if (loading)
    return (
      <div className="study-page-container loading-wrapper">
        <Spinner
          size={40}
          weight={bold}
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
              <label>Deck Name</label>
              <input 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="Vocabulary"
              autoFocus/>
            </div>
            <div className="modal-actions">
               <button className="btn-cancel" onClick={()=>setOpenModal(false)}>Cancel</button>
               <button className="btn-confirm" onClick={handleCreate}>
                 Create Deck
               </button>
            </div>
          </div>
        </div>
      )}{
        deleteConfirm.show&&(
            <div className="modal-overlay" onClick={()=>setDeleteConfirm({show: false, id: null, name: ""})}>
                <div className="modal-content delete-modal" onClick={(e)=>e.stopPropagation()}>
                    <WarningCircle size={48} weight='fill' color='#ef4444'/>
                    <h3>Delete Decks?</h3>
                    <p>Are you sure you want to delete the deck "<strong>{deleteConfirm.name}</strong>"?</p>
                    <div className="modal-actions-center">
                        <button className="modal-cancel" onClick={()=>setDeleteConfirm({show: false, id: null, name: ""})}>
                            Cancel
                        </button>
                        <button className="modal-confirm" onClick={handleExecuteDelete}>
                            Delete Now                   
                        </button>
                    </div>
                </div>

            </div>
        )
      }
      <header className="study-header-pro">
        <h1><Books size={32} /> My Flashcard Decks</h1>
        <button className="btn-create-pro" onClick={()=>setOpenModal(true)}>
            <Plus weight='bold'/> Create New Deck
        </button>
      </header>
      <div className="topic-grid-pro">
        {decks.map((d)=>{
            return (
                <div className="topic-card-pro"
                    key={d.deck_id}
                    onClick={()=>navigate(`/flashcards/${d.deck_id}`)}
                >
                    <h3>{d.name}</h3>
                    <p style={{color:'white'}}>{d.description}</p>
                    <div className="card-footer">
                        <span className="trash-icon" onClick={(e,d)}></span>
                    </div>
                </div>
            )
        })}
      </div>
    </div>
  );
}
