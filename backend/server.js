import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

let issues = [
  {
    id: 1,
    title: "Exemple: bouton cassé",
    description: "Le bouton 'Valider' ne répond pas.",
    status: "IN_PROGRESS",
    priority: "MEDIUM"
  }
];

let nextId = 2;

// GET /issues - Récupérer toutes les issues
app.get("/issues", (req, res) => {
  res.json(issues);
});

// POST /issues - Créer une issue
app.post("/issues", (req, res) => {
  const { title, description, priority } = req.body;
  
  if (!title || !description || !priority) {
    return res.status(400).json({ error: "Champs manquants" });
  }

  const newIssue = {
    id: nextId++,
    title,
    description,
    status: "OPEN",
    priority
  };

  issues.push(newIssue);
  res.status(201).json(newIssue);
});

// PATCH /issues/:id - Modifier le statut
app.patch("/issues/:id", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const validStatuses = ["OPEN", "IN_PROGRESS", "DONE"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: "Statut invalide" });
  }

  const issue = issues.find(i => i.id === id);
  if (!issue) {
    return res.status(404).json({ error: "Issue non trouvée" });
  }

  issue.status = status;
  res.json(issue);
});

// DELETE /issues/:id - Supprimer une issue
app.delete("/issues/:id", (req, res) => {
  const id = Number(req.params.id);
  const initialLength = issues.length;
  
  issues = issues.filter(i => i.id !== id);
  
  if (issues.length === initialLength) {
    return res.status(404).json({ error: "Issue non trouvée" });
  }

  res.status(204).send();
});

app.listen(3001, () => {
  console.log("API running on http://localhost:3001");
});