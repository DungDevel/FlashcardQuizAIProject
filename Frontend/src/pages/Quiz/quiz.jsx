<div className="quiz-grid-pro">
          {decks.map((d) => (
            <div key={d.id} className="quiz-card-pro">
              <div className="card-main-info">
                <h3 style={{ textTransform: "uppercase" }}>{d.name}</h3>
                <div className="quiz-type-selector-buttons">
                  <button onClick={() => handleSelectDeck(d, "multiple")}>
                    <ListBullets size={16} /> CHOICE
                  </button>
                  <button onClick={() => handleSelectDeck(d, "truefalse")}>
                    <CheckSquare size={16} /> T/F
                  </button>
                  <button onClick={() => handleSelectDeck(d, "fillblank")}>
                    <PencilLine size={16} /> FILL
                  </button>
                </div>
              </div>
              <div className="card-upload-zone">
                <button
                  className="btn-ai-generate"
                  onClick={() => {
                    setTargetDeckId(d.id);
                    setShowModal(true);
                  }}
                >
                  <FileArrowUp size={16} /> GENERATE QUIZ
                </button>
              </div>
            </div>
          ))}
        </div>