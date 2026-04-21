import { useAuth } from "../contexts/AuthContext";
import FarmerDashboard from "./dashboards/FarmerDashboard";
import LaborDashboard from "./dashboards/LaborDashboard";
import AssetOwnerDashboard from "./dashboards/AssetOwnerDashboard";
import DealerDashboard from "./dashboards/DealerDashboard";
import BuyerDashboard from "./dashboards/BuyerDashboard";
import EquipmentOwnerDashboard from "./dashboards/EquipmentOwnerDashboard";
import LivestockOwnerDashboard from "./dashboards/LivestockOwnerDashboard";

function Dashboard() {
  const { profile } = useAuth();

  const dashboards = {
    farmer: <FarmerDashboard />,
    labor: <LaborDashboard />,
    asset_owner: <AssetOwnerDashboard />,
    dealer: <DealerDashboard />,
    buyer: <BuyerDashboard />,
    equipment_owner: <EquipmentOwnerDashboard />,
    livestock_owner: <LivestockOwnerDashboard />,
  };

  return dashboards[profile?.role] || <div className="card">No dashboard available for this role.</div>;
}

export default Dashboard;
