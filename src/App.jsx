import { Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import Overview from "@/pages/Overview";
import MetaProbeExtract from "@/pages/MetaProbeExtract";
import FetchFence from "@/pages/FetchFence";
import FetchFenceResolver from "@/pages/FetchFenceResolver";
import FetchFenceEvaluate from "@/pages/FetchFenceEvaluate";
import Ecosystem from "@/pages/Ecosystem";

// The route table. A library owns a folder of routes (/metaprobe/...), so adding
// a function to a library means adding one <Route> here plus one entry in
// config/navigation.js.
export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Overview />} />

        <Route path="metaprobe">
          <Route index element={<Navigate to="extract" replace />} />
          <Route path="extract" element={<MetaProbeExtract />} />
        </Route>

        <Route path="fetchfence">
          <Route index element={<Navigate to="inspect" replace />} />
          <Route path="inspect" element={<FetchFence />} />
          <Route path="resolver" element={<FetchFenceResolver />} />
          <Route path="evaluate" element={<FetchFenceEvaluate />} />
        </Route>

        <Route path="ecosystem" element={<Ecosystem />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
