import { BookOpen, Plus } from "lucide-react";
import { Link } from "react-router-dom";

export default function EmptyState({ title = "Your plan starts here", description = "Add a study session and give your goals a little structure." }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><BookOpen size={22} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      <Link to="/sessions/new" className="button button-primary"><Plus size={17} /> Plan a session</Link>
    </div>
  );
}
