<?php
require_once 'config.php';

$action = $_GET['action'] ?? 'dashboard';
$method = $_SERVER['REQUEST_METHOD'];

switch ($action) {
    case 'dashboard':
        $res = $conn->query('SELECT * FROM v_dashboard_summary');
        $summary = $res ? $res->fetch_assoc() : [];
        json_response(['ok' => true, 'data' => $summary]);

    case 'devices':
        if ($method === 'GET') {
            $code = trim($_GET['code'] ?? '');
            if ($code !== '') {
                $stmt = $conn->prepare(
                    'SELECT d.*, l.code AS location_code, l.name AS location_name, v.code AS vendor_code, v.name AS vendor_name
                     FROM devices d
                     LEFT JOIN locations l ON d.location_id = l.id
                     LEFT JOIN vendors v ON d.vendor_id = v.id
                     WHERE d.code = ?'
                );
                $stmt->bind_param('s', $code);
                $stmt->execute();
                $row = $stmt->get_result()->fetch_assoc();
                if (!$row) json_response(['ok' => false, 'error' => 'Không tìm thấy thiết bị'], 404);
                json_response(['ok' => true, 'data' => $row]);
            }
            $res = $conn->query(
                'SELECT d.*, l.code AS location_code, l.name AS location_name, v.code AS vendor_code, v.name AS vendor_name
                 FROM devices d
                 LEFT JOIN locations l ON d.location_id = l.id
                 LEFT JOIN vendors v ON d.vendor_id = v.id
                 ORDER BY d.code ASC'
            );
            $rows = [];
            while ($r = $res->fetch_assoc()) $rows[] = $r;
            json_response(['ok' => true, 'data' => $rows]);
        }
        if ($method === 'POST') {
            $b = read_json_body();
            $stmt = $conn->prepare(
                'INSERT INTO devices (code, name, category, brand, model, serial_number, custodian, purchase_date, warranty_end, purchase_price, maintenance_cycle_days, next_maintenance, criticality, status, specs)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                   name=VALUES(name), category=VALUES(category), brand=VALUES(brand), model=VALUES(model),
                   serial_number=VALUES(serial_number), custodian=VALUES(custodian), purchase_date=VALUES(purchase_date),
                   warranty_end=VALUES(warranty_end), purchase_price=VALUES(purchase_price),
                   maintenance_cycle_days=VALUES(maintenance_cycle_days), next_maintenance=VALUES(next_maintenance),
                   criticality=VALUES(criticality), status=VALUES(status), specs=VALUES(specs)'
            );
            $price = (float)($b['purchase_price'] ?? 0);
            $cycle = (int)($b['maintenance_cycle_days'] ?? 90);
            $stmt->bind_param(
                'sssssssssdsssss',
                $b['code'], $b['name'], $b['category'], $b['brand'], $b['model'],
                $b['serial_number'], $b['custodian'], $b['purchase_date'], $b['warranty_end'],
                $price, $cycle, $b['next_maintenance'], $b['criticality'], $b['status'], $b['specs']
            );
            if (!$stmt->execute()) json_response(['ok' => false, 'error' => $stmt->error], 400);
            json_response(['ok' => true, 'message' => 'Đã lưu thiết bị'], 201);
        }
        if ($method === 'DELETE') {
            $code = trim($_GET['code'] ?? '');
            $stmt = $conn->prepare('DELETE FROM devices WHERE code = ?');
            $stmt->bind_param('s', $code);
            $stmt->execute();
            json_response(['ok' => true, 'deleted' => $stmt->affected_rows]);
        }
        break;

    case 'work_orders':
        if ($method === 'GET') {
            $res = $conn->query('SELECT * FROM work_orders ORDER BY created_at DESC');
            $rows = [];
            while ($r = $res->fetch_assoc()) $rows[] = $r;
            json_response(['ok' => true, 'data' => $rows]);
        }
        if ($method === 'POST') {
            $b = read_json_body();
            $stmt = $conn->prepare(
                'INSERT INTO work_orders (id, device_code, title, type, priority, kanban_status, reported_by, due_date, description, resolution, labor_cost)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                   title=VALUES(title), type=VALUES(type), priority=VALUES(priority),
                   kanban_status=VALUES(kanban_status), due_date=VALUES(due_date),
                   description=VALUES(description), resolution=VALUES(resolution), labor_cost=VALUES(labor_cost)'
            );
            $status = $b['kanban_status'] ?? 'pending';
            $resolution = $b['resolution'] ?? '';
            $labor = (float)($b['labor_cost'] ?? 0);
            $stmt->bind_param(
                'ssssssssssd',
                $b['id'], $b['device_code'], $b['title'], $b['type'],
                $b['priority'], $status, $b['reported_by'], $b['due_date'],
                $b['description'], $resolution, $labor
            );
            if (!$stmt->execute()) json_response(['ok' => false, 'error' => $stmt->error], 400);
            json_response(['ok' => true, 'message' => 'Đã lưu phiếu công việc'], 201);
        }
        if ($method === 'PUT') {
            $b = read_json_body();
            $id = $b['id'] ?? '';
            $status = $b['kanban_status'] ?? 'pending';
            $completed = ($status === 'completed') ? date('Y-m-d') : null;
            $stmt = $conn->prepare('UPDATE work_orders SET kanban_status = ?, completed_date = ? WHERE id = ?');
            $stmt->bind_param('sss', $status, $completed, $id);
            if (!$stmt->execute()) json_response(['ok' => false, 'error' => $stmt->error], 400);
            json_response(['ok' => true, 'updated' => $stmt->affected_rows]);
        }
        break;

    case 'spare_parts':
        if ($method === 'GET') {
            $res = $conn->query('SELECT * FROM spare_parts ORDER BY code ASC');
            $rows = [];
            while ($r = $res->fetch_assoc()) $rows[] = $r;
            json_response(['ok' => true, 'data' => $rows]);
        }
        if ($method === 'POST') {
            $b = read_json_body();
            $stmt = $conn->prepare(
                'INSERT INTO spare_parts (code, name, category, unit, stock_qty, min_qty, unit_price, shelf_location)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                   name=VALUES(name), category=VALUES(category), unit=VALUES(unit),
                   stock_qty=VALUES(stock_qty), min_qty=VALUES(min_qty),
                   unit_price=VALUES(unit_price), shelf_location=VALUES(shelf_location)'
            );
            $qty = (int)($b['stock_qty'] ?? 0);
            $min = (int)($b['min_qty'] ?? 2);
            $price = (float)($b['unit_price'] ?? 0);
            $stmt->bind_param('ssssiids', $b['code'], $b['name'], $b['category'], $b['unit'], $qty, $min, $price, $b['shelf_location']);
            if (!$stmt->execute()) json_response(['ok' => false, 'error' => $stmt->error], 400);
            json_response(['ok' => true, 'message' => 'Đã lưu linh kiện'], 201);
        }
        break;

    case 'locations':
        $res = $conn->query('SELECT * FROM locations ORDER BY code ASC');
        $rows = [];
        while ($r = $res->fetch_assoc()) $rows[] = $r;
        json_response(['ok' => true, 'data' => $rows]);

    case 'vendors':
        $res = $conn->query('SELECT * FROM vendors ORDER BY code ASC');
        $rows = [];
        while ($r = $res->fetch_assoc()) $rows[] = $r;
        json_response(['ok' => true, 'data' => $rows]);

    case 'maintenance_logs':
        if ($method === 'GET') {
            $res = $conn->query('SELECT * FROM maintenance_logs ORDER BY maintenance_date DESC, id DESC');
            $rows = [];
            while ($r = $res->fetch_assoc()) $rows[] = $r;
            json_response(['ok' => true, 'data' => $rows]);
        }
        if ($method === 'POST') {
            $b = read_json_body();
            $stmt = $conn->prepare(
                'INSERT INTO maintenance_logs (device_code, maintenance_date, type, content, replaced_parts, technician_name, downtime_hours, cost, status_after)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $down = (float)($b['downtime_hours'] ?? 0);
            $cost = (float)($b['cost'] ?? 0);
            $stmt->bind_param('ssssssdds', $b['device_code'], $b['maintenance_date'], $b['type'], $b['content'], $b['replaced_parts'], $b['technician_name'], $down, $cost, $b['status_after']);
            if (!$stmt->execute()) json_response(['ok' => false, 'error' => $stmt->error], 400);
            json_response(['ok' => true, 'message' => 'Đã lưu lịch sử bảo trì'], 201);
        }
        break;

    case 'audit_logs':
        $res = $conn->query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 200');
        $rows = [];
        while ($r = $res->fetch_assoc()) $rows[] = $r;
        json_response(['ok' => true, 'data' => $rows]);

    default:
        json_response(['ok' => false, 'error' => 'Endpoint không tồn tại'], 404);
}
?>
