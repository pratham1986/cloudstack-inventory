export interface CloudSite {
  site_id: string;
  region: string;
  city: string;
  location_idc: string;
  oem: string;
  function: string;
  cloud_platform: string;
  cloud_version: string;
  status: string;
  underlay_ip: string;
  cloud_name: string;
  total_servers: number;
  total_switches: number;
  total_racks: number;
  commissioning_date: string;
  last_audit_date: string;
  contact_person: string;
  remarks: string;
}

export interface Server {
  server_id: string;
  site_id: string;
  region: string;
  city: string;
  cloud_name: string;
  project_name: string;
  hardware_name: string;
  product_id: string;
  serial_number: string;
  purpose: string;
  node_type: string;
  cpu_spec: string;
  memory: string;
  storage: string;
  network_interface: string;
  host_name: string;
  mgmt_ip: string;
  bmc_cimc_ip: string;
  rack_id: string;
  rack_position_u: string;
  os_version: string;
  firmware_version: string;
  eos_date: string;
  eol_date: string;
  eos_support_date: string;
  warranty_expiry: string;
  status: string;
  last_updated: string;
  remarks: string;
}

export interface NetworkDevice {
  device_id: string;
  site_id: string;
  region: string;
  city: string;
  cloud_name: string;
  device_type: string;
  device_name: string;
  oem: string;
  model: string;
  serial_number: string;
  mgmt_ip: string;
  port_count: number;
  port_speed: string;
  uplink_config: string;
  firmware_version: string;
  rack_id: string;
  rack_position_u: string;
  eos_date: string;
  eol_date: string;
  eos_support_date: string;
  warranty_expiry: string;
  status: string;
  last_updated: string;
  remarks: string;
}

export interface Rack {
  rack_id: string;
  site_id: string;
  region: string;
  city: string;
  cloud_name: string;
  floor: string;
  room_hall: string;
  rack_type: string;
  total_u: number;
  used_u: number;
  available_u: number;
  power_feed_a_kw: number;
  power_feed_b_kw: number;
  max_power_kw: number;
  current_draw_kw: number;
  cooling_zone: string;
  status: string;
  last_updated: string;
  remarks: string;
}

export interface Software {
  sw_id: string;
  site_id: string;
  region: string;
  city: string;
  cloud_name: string;
  component_name: string;
  version: string;
  patch_level: string;
  vendor: string;
  node_type: string;
  license_type: string;
  license_qty: number;
  license_expiry: string;
  support_contract_id: string;
  support_expiry: string;
  eos_date: string;
  eol_date: string;
  latest_version: string;
  upgrade_planned: string;
  status: string;
  last_updated: string;
  remarks: string;
}

export interface EosEolItem {
  asset_type: 'Server' | 'Network' | 'Software';
  asset_id: string;
  region: string;
  city: string;
  cloud_name: string;
  name: string;
  model: string;
  serial_number: string;
  eos_date: string;
  eol_date: string;
  warranty_expiry: string;
  status: string;
  days_until_eol: number;
  risk_level: string;
}

export function calculateRisk(eolDate: string | null): { level: string; color: string; days: number | null } {
  if (!eolDate) return { level: 'UNKNOWN', color: '#94a3b8', days: null };
  const days = Math.floor((new Date(eolDate).getTime() - Date.now()) / 86400000);
  if (days < 0) return { level: 'EXPIRED', color: '#dc2626', days };
  if (days < 90) return { level: 'CRITICAL', color: '#ef4444', days };
  if (days < 180) return { level: 'HIGH', color: '#ea580c', days };
  if (days < 365) return { level: 'MEDIUM', color: '#ca8a04', days };
  return { level: 'LOW', color: '#16a34a', days };
}

export const REGIONS = ['West', 'North', 'South', 'East', 'Central'];
export const OEMS = ['Nokia', 'Ericsson', 'Cisco', 'Huawei', 'Samsung', 'ZTE', 'Juniper', 'Dell', 'HPE', 'Lenovo'];
export const FUNCTIONS = ['VoLTE', 'Packet Core', 'IMS', 'EPC', '5G Core', 'vRAN', 'BSC', 'MSC', 'Other'];
export const SITE_STATUSES = ['Live', 'Non-Live', 'Under Modernisation', 'Powered Off', 'Decommissioned', 'Planning'];
export const DEVICE_STATUSES = ['Active', 'Standby', 'Decommissioned', 'Under Maintenance', 'Faulty', 'Powered Off'];
export const NODE_TYPES = ['Control Plane', 'User Plane', 'EPG GW', 'Management', 'Storage', 'Compute', 'Signaling'];
export const DEVICE_TYPES = ['TOR Switch', 'Spine Switch', 'Leaf Switch', 'MGMT Switch', 'Router', 'Firewall', 'Load Balancer'];
