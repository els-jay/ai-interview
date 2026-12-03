import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  type DragEndEvent,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { useState } from 'react'
import { registrationSequence } from '@/data/roleplayScenarios'
import { useInterviewStore } from '@/store/interviewStore'
import { ActivityInstructions } from '@/components/shared/ActivityInstructions'
import { Button } from '@/components/ui/button'

function SortableItem({ id, label, index }: { id: string; label: string; index: number }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`flex items-center gap-3 rounded-xl border border-border bg-white px-3 py-3 shadow-sm ${
        isDragging ? 'z-10 border-brand-300 shadow-md' : ''
      }`}
    >
      <button
        type="button"
        className="text-ink-400 hover:text-ink-700"
        aria-label={`Drag ${label}`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-100 text-xs font-semibold text-ink-700">
        {index + 1}
      </span>
      <span className="text-sm font-medium text-ink-800">{label}</span>
    </div>
  )
}

export function DragDropAssessment() {
  const completeActivity = useInterviewStore((s) => s.completeActivity)

  const initialOrder = [...registrationSequence.items].reverse().map((item) => item.id)
  const [order, setOrder] = useState<string[]>(initialOrder)
  const [submitting, setSubmitting] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    setOrder((items) => {
      const oldIndex = items.indexOf(String(active.id))
      const newIndex = items.indexOf(String(over.id))
      return arrayMove(items, oldIndex, newIndex)
    })
  }

  const handleSubmit = async () => {
    if (submitting) return
    setSubmitting(true)
    await completeActivity('drag-drop-registration', {
      order,
      labels: order.map(
        (id) => registrationSequence.items.find((item) => item.id === id)?.label ?? id,
      ),
    })
    setSubmitting(false)
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <ActivityInstructions
        title={registrationSequence.title}
        description={registrationSequence.description}
        guidance="Drag them into order. Reset puts them back."
      />
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={order} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {order.map((id, index) => {
              const item = registrationSequence.items.find((entry) => entry.id === id)!
              return <SortableItem key={id} id={id} label={item.label} index={index} />
            })}
          </div>
        </SortableContext>
      </DndContext>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setOrder(initialOrder)}>
          Reset
        </Button>
        <Button onClick={handleSubmit} disabled={submitting}>
          Submit
        </Button>
      </div>
    </div>
  )
}
