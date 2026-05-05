import { Card, Tag, Typography, Select, Avatar, Spin, Space, Badge, Button } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors,
  type DragEndEvent, type DragStartEvent,
} from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { candidatesApi, positionsApi } from '../../api'
import type { Candidate, PipelineStatus } from '../../types'
import { PIPELINE_STATUS_LABELS } from '../../types'
import { useNavigate } from 'react-router-dom'

const COLUMNS: PipelineStatus[] = ['new', 'screening', 'interview', 'offer', 'hired', 'rejected']
const COLUMN_COLORS: Record<PipelineStatus, string> = {
  new: '#d9d9d9', screening: '#bae0ff', interview: '#ffe58f',
  offer: '#b5f5ec', hired: '#d9f7be', rejected: '#ffccc7',
}

function CandidateCard({ candidate, isDragging }: { candidate: Candidate; isDragging?: boolean }) {
  const navigate = useNavigate()
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: candidate.id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <Card
        size="small"
        className="kanban-card"
        style={{ marginBottom: 8, cursor: 'grab', border: '1px solid #f0f0f0' }}
        hoverable
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
          <Avatar icon={<UserOutlined />} size={28} style={{ background: '#1677ff', flexShrink: 0, marginTop: 2 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Typography.Text
              strong
              style={{ display: 'block', fontSize: 13, cursor: 'pointer', color: '#1677ff' }}
              onClick={(e) => { e.stopPropagation(); navigate(`/candidates/${candidate.id}`) }}
            >
              {candidate.full_name || candidate.email}
            </Typography.Text>
            <Typography.Text type="secondary" style={{ fontSize: 11 }}>{candidate.email}</Typography.Text>
            <div style={{ marginTop: 4 }}>
              {(candidate.skills || []).slice(0, 2).map((s) => (
                <Tag key={s} style={{ fontSize: 11, marginBottom: 2 }}>{s}</Tag>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

function KanbanColumn({ status, candidates }: { status: PipelineStatus; candidates: Candidate[] }) {
  const { setNodeRef, isOver } = useSortable({ id: status, disabled: true } as Parameters<typeof useSortable>[0])

  return (
    <div
      ref={setNodeRef}
      style={{
        minWidth: 250,
        maxWidth: 280,
        background: isOver ? '#e6f4ff' : '#f5f5f5',
        borderRadius: 8,
        padding: 12,
        flexShrink: 0,
        transition: 'background 0.2s',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <Space>
          <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLUMN_COLORS[status], display: 'inline-block' }} />
          <Typography.Text strong style={{ fontSize: 13 }}>{PIPELINE_STATUS_LABELS[status]}</Typography.Text>
        </Space>
        <Badge count={candidates.length} showZero color={candidates.length ? '#1677ff' : '#d9d9d9'} />
      </div>
      <SortableContext items={candidates.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        {candidates.map((c) => <CandidateCard key={c.id} candidate={c} />)}
      </SortableContext>
      {candidates.length === 0 && (
        <div style={{ textAlign: 'center', padding: '16px 0', color: '#bfbfbf', fontSize: 12 }}>Không có ứng viên</div>
      )}
    </div>
  )
}

export default function KanbanPage() {
  const qc = useQueryClient()
  const [positionId, setPositionId] = useState<number | undefined>()
  const [activeId, setActiveId] = useState<number | null>(null)

  const { data: candidates = [], isLoading } = useQuery({
    queryKey: ['candidates', '', undefined, positionId],
    queryFn: () => candidatesApi.list({ position_id: positionId }).then((r) => r.data),
  })

  const { data: positions = [] } = useQuery({
    queryKey: ['positions'],
    queryFn: () => positionsApi.list().then((r) => r.data),
  })

  const pipelineMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: PipelineStatus }) =>
      candidatesApi.updatePipeline(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['candidates'] }),
  })

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  const grouped = COLUMNS.reduce((acc, col) => {
    acc[col] = candidates.filter((c) => c.pipeline_status === col)
    return acc
  }, {} as Record<PipelineStatus, Candidate[]>)

  const activeCandidate = activeId ? candidates.find((c) => c.id === activeId) : null

  const onDragStart = (e: DragStartEvent) => setActiveId(e.active.id as number)

  const onDragEnd = (e: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = e
    if (!over || active.id === over.id) return

    const targetStatus = COLUMNS.find((col) => col === String(over.id)) as PipelineStatus | undefined
    if (targetStatus) {
      pipelineMutation.mutate({ id: active.id as number, status: targetStatus })
    }
  }

  if (isLoading) return <div style={{ textAlign: 'center', paddingTop: 80 }}><Spin size="large" /></div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>Kanban Pipeline</Typography.Title>
        <Select
          style={{ width: 250 }}
          placeholder="Lọc theo vị trí"
          allowClear
          options={positions.map((p) => ({ value: p.id, label: p.title }))}
          onChange={setPositionId}
        />
      </div>

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 16, minHeight: 'calc(100vh - 200px)' }}>
          {COLUMNS.map((col) => (
            <KanbanColumn key={col} status={col} candidates={grouped[col]} />
          ))}
        </div>

        <DragOverlay>
          {activeCandidate && <CandidateCard candidate={activeCandidate} isDragging />}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
